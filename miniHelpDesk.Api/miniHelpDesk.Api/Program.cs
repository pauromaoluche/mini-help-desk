using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using miniHelpDesk.Api.Contracts;
using miniHelpDesk.Api.Middlewares;
using miniHelpDesk.Application.Interfaces;
using miniHelpDesk.Application.Mappings;
using miniHelpDesk.Application.Services;
using miniHelpDesk.Core.Entities;
using miniHelpDesk.Core.Interface;
using miniHelpDesk.Infrastructure.Data;
using miniHelpDesk.Infrastructure.Repositories;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddHttpContextAccessor();

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontPolicy", policy =>
    {
        policy
            .WithOrigins("http://localhost:4200")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
    )
);

builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<ITicketService, TicketService>();
builder.Services.AddScoped<ITicketRepository, TicketRepository>();
builder.Services.AddScoped<ISectorService, SectorService>();
builder.Services.AddScoped<ISectorRepository, SectorRepository>();
builder.Services.AddAutoMapper(_ => { }, typeof(UserMappingProfile).Assembly);

builder.Services.Configure<ApiBehaviorOptions>(options =>
{
    options.InvalidModelStateResponseFactory = context =>
    {
        var errors = context.ModelState
            .Where(entry => entry.Value?.Errors.Count > 0)
            .SelectMany(entry => entry.Value!.Errors.Select(error => new
            {
                Field = entry.Key,
                Message = error.ErrorMessage
            }));

        if (context.HttpContext.Request.Path.StartsWithSegments("/api/tickets") ||
            context.HttpContext.Request.Path.StartsWithSegments("/api/users"))
        {
            return new BadRequestObjectResult(ApiResponse<object>.Fail(
                "validation_error", "Confira os dados informados.", errors));
        }

        return new BadRequestObjectResult(new
        {
            Message = "Validation failed.",
            Errors = errors
        });
    };
});

var jwtKey = builder.Configuration["Jwt:Key"]!;
var jwtIssuer = builder.Configuration["Jwt:Issuer"]!;
var jwtAudience = builder.Configuration["Jwt:Audience"]!;

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.IncludeErrorDetails = true;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,
            ValidateAudience = true,
            ValidAudience = jwtAudience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };

        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                Console.WriteLine(
                    $"Token recebido: {!string.IsNullOrEmpty(context.Token)}"
                );

                return Task.CompletedTask;
            },


                OnAuthenticationFailed = context =>
                {
                    Console.WriteLine(context.Exception.ToString());
                    return Task.CompletedTask;
                },

            OnChallenge = context =>
            {
                Console.WriteLine($"Erro: {context.Error}");
                Console.WriteLine($"Descrição: {context.ErrorDescription}");
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

// Swagger
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "miniHelpDesk API",
        Version = "v1"
    });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Cole seu token JWT aqui."
    });

    options.AddSecurityRequirement(document =>
        new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("Bearer", document)] = []
        });
});

var app = builder.Build();

var shouldSeedDatabase = args.Any(arg => string.Equals(arg, "--seed", StringComparison.OrdinalIgnoreCase));

if (shouldSeedDatabase)
{
    using var scope = app.Services.CreateScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var passwordHasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher<User>>();

    dbContext.Database.Migrate();
    SectorSeeder.SeedSectorAsync(dbContext).GetAwaiter().GetResult();
    UserSeeder.SeedUsersAsync(dbContext, passwordHasher).GetAwaiter().GetResult();
    TicketSeeder.SeedTicketsAsync(dbContext).GetAwaiter().GetResult();

    Console.WriteLine("Seed executado com sucesso.");
    return;
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}


app.UseHttpsRedirection();
app.UseMiddleware<ExceptionMiddleware>();
app.UseCors("FrontPolicy");
app.UseStatusCodePages(async statusContext =>
{
    var context = statusContext.HttpContext;
    var isTickets = context.Request.Path.StartsWithSegments("/api/tickets");
    var isUsers = context.Request.Path.StartsWithSegments("/api/users");
    if (!isTickets && !isUsers)
        return;

    if (context.Response.StatusCode == StatusCodes.Status401Unauthorized)
        await context.Response.WriteAsJsonAsync(ApiResponse<object>.Fail("unauthorized",
            isTickets ? "Faça login para acessar os chamados." : "Faça login para acessar os usuários."));
    else if (context.Response.StatusCode == StatusCodes.Status403Forbidden)
        await context.Response.WriteAsJsonAsync(ApiResponse<object>.Fail("forbidden", "Você não tem permissão para realizar esta ação."));
});
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
