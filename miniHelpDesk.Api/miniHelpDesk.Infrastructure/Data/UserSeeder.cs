using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using miniHelpDesk.Core.Entities;
using miniHelpDesk.Core.Entities.Enums;

namespace miniHelpDesk.Infrastructure.Data
{
    public static class UserSeeder
    {
        public static async Task SeedUsersAsync(AppDbContext context, IPasswordHasher<User> passwordHasher)
        {
            var userDefinitions = new[]
            {
                new UserSeedDefinition("admin", UserRoleEnum.Admin, null),
                new UserSeedDefinition("manager1", UserRoleEnum.Manager, "Support"),
                new UserSeedDefinition("manager2", UserRoleEnum.Manager, "Development"),
                new UserSeedDefinition("manager3", UserRoleEnum.Manager, "Sales"),
                new UserSeedDefinition("user1", UserRoleEnum.User, "Support"),
                new UserSeedDefinition("user2", UserRoleEnum.User, "Support"),
                new UserSeedDefinition("user3", UserRoleEnum.User, "Development"),
                new UserSeedDefinition("user4", UserRoleEnum.User, "Development"),
                new UserSeedDefinition("user5", UserRoleEnum.User, "Sales"),
                new UserSeedDefinition("user6", UserRoleEnum.User, "Sales")
            };

            var usersByEmail = await context.Users
                .Include(u => u.Sectors)
                .ToDictionaryAsync(u => u.Email);

            var sectorsByName = await context.Sectors
                .ToDictionaryAsync(s => s.Name);

            foreach (var definition in userDefinitions)
            {
                var email = $"{definition.Name}@hotmail.com";

                if (!usersByEmail.TryGetValue(email, out var existingUser))
                {
                    var newUser = new User(
                        definition.Name,
                        email,
                        string.Empty,
                        definition.Role
                    );

                    newUser.UpdatePassword(passwordHasher.HashPassword(newUser, "12345678"));

                    if (!string.IsNullOrWhiteSpace(definition.SectorName)
                        && sectorsByName.TryGetValue(definition.SectorName, out var sector))
                    {
                        newUser.UpdateSectors([sector]);
                    }

                    await context.Users.AddAsync(newUser);
                    continue;
                }

                existingUser.UpdateDetails(definition.Name, email, definition.Role);
                existingUser.UpdatePassword(passwordHasher.HashPassword(existingUser, "12345678"));

                if (string.IsNullOrWhiteSpace(definition.SectorName))
                {
                    existingUser.UpdateSectors([]);
                    continue;
                }

                if (sectorsByName.TryGetValue(definition.SectorName, out var existingSector))
                {
                    existingUser.UpdateSectors([existingSector]);
                }
            }

            await context.SaveChangesAsync();
        }

        private sealed record UserSeedDefinition(string Name, UserRoleEnum Role, string? SectorName);
    }
}
