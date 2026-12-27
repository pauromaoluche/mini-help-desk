using miniHelpDesk.Api.Contracts;
using miniHelpDesk.Application.common;
using System.Text.Json;

namespace miniHelpDesk.Api.Middlewares
{
    public class ExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ExceptionMiddleware> _logger;

        public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task Invoke(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (ApiException ex)
            {
                context.Response.StatusCode = ex.StatusCode;
                context.Response.ContentType = "application/json";

                var message = context.Request.Path.StartsWithSegments("/api/tickets")
                    ? ex.Code switch
                    {
                        "ticket_not_found" => "Chamado não encontrado.",
                        "user_not_found" => "Usuário não encontrado.",
                        "sector_not_found" => "Setor não encontrado.",
                        "ticket_not_updated" => "Nenhuma alteração foi feita no chamado.",
                        "ticket_already_assigned" => "O chamado já está atribuído.",
                        "ticket_closed" => "Este chamado está fechado e não pode ser alterado.",
                        "invalid_assigned_filter" => "Informe 'all', 'empty' ou um identificador de usuário válido no filtro de responsável.",
                        _ => ex.Message
                    }
                    : context.Request.Path.StartsWithSegments("/api/users")
                        ? ex.Code switch
                        {
                            "user_not_found" => "Usuário não encontrado.",
                            "email_already_exists" => "Já existe um usuário com este e-mail.",
                            "forbidden_role_assignment" => "Você não tem permissão para atribuir este perfil.",
                            "forbidden_action" => "Você não tem permissão para realizar esta ação.",
                            _ => ex.Message
                        }
                        : ex.Message;
                var payload = ApiResponse<object>.Fail(ex.Code, message);
                await WriteResponseAsync(context, payload);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erro inesperado ao processar a requisição.");
                context.Response.StatusCode = 500;
                context.Response.ContentType = "application/json";

                var message = context.Request.Path.StartsWithSegments("/api/tickets") ||
                              context.Request.Path.StartsWithSegments("/api/users")
                    ? "Não foi possível concluir a operação. Tente novamente mais tarde."
                    : "Erro interno.";
                var payload = ApiResponse<object>.Fail("internal_error", message);
                await WriteResponseAsync(context, payload);
            }
        }

        private static Task WriteResponseAsync(HttpContext context, ApiResponse<object> payload)
        {
            var options = context.Request.Path.StartsWithSegments("/api/tickets") ||
                          context.Request.Path.StartsWithSegments("/api/users")
                ? new JsonSerializerOptions(JsonSerializerDefaults.Web)
                : null;
            return context.Response.WriteAsync(JsonSerializer.Serialize(payload, options));
        }
    }
}
