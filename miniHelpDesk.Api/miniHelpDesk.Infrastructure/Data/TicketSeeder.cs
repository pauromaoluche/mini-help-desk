using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using miniHelpDesk.Core.Entities;
using miniHelpDesk.Core.Entities.Enums;

namespace miniHelpDesk.Infrastructure.Data
{
    public static class TicketSeeder
    {
        public static async Task SeedTicketsAsync(AppDbContext context)
        {
            var tickets = await LoadTicketsAsync();
            if (tickets.Count == 0)
            {
                return;
            }

            var adminId = await context.Users
                .Where(u => u.Email == "admin@hotmail.com")
                .Select(u => u.Id)
                .FirstOrDefaultAsync();

            if (adminId == 0)
            {
                return;
            }

            var sectorIds = await context.Sectors
                .Select(s => s.Id)
                .ToHashSetAsync();

            var existingTicketKeys = await context.Tickets
                .Select(t => new { t.Title, t.SectorId })
                .ToListAsync();

            var existingTicketSet = existingTicketKeys
                .Select(t => BuildKey(t.Title, t.SectorId))
                .ToHashSet(StringComparer.OrdinalIgnoreCase);

            var ticketsToAdd = new List<Ticket>();

            foreach (var item in tickets)
            {
                if (!Enum.IsDefined(typeof(TicketCategoryEnum), item.Category)
                    || !Enum.IsDefined(typeof(TicketPriorityEnum), item.Priority)
                    || !sectorIds.Contains(item.SectorId))
                {
                    continue;
                }

                var key = BuildKey(item.Title, item.SectorId);
                if (existingTicketSet.Contains(key))
                {
                    continue;
                }

                var ticket = new Ticket(
                    item.Title,
                    item.Description,
                    (TicketCategoryEnum)item.Category,
                    (TicketPriorityEnum)item.Priority,
                    adminId,
                    item.SectorId
                );

                ticketsToAdd.Add(ticket);
                existingTicketSet.Add(key);
            }

            if (ticketsToAdd.Count == 0)
            {
                return;
            }

            await context.Tickets.AddRangeAsync(ticketsToAdd);
            await context.SaveChangesAsync();
        }

        private static async Task<List<TicketSeedItem>> LoadTicketsAsync()
        {
            const string fileName = "tickets-exemplo.json";
            var appBaseFile = Path.Combine(AppContext.BaseDirectory, "Data", fileName);
            var sourceFile = Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), "..", "miniHelpDesk.Infrastructure", "Data", fileName));

            var filePath = File.Exists(appBaseFile) ? appBaseFile : sourceFile;
            if (!File.Exists(filePath))
            {
                return [];
            }

            var json = await File.ReadAllTextAsync(filePath);

            return JsonSerializer.Deserialize<List<TicketSeedItem>>(json, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            }) ?? [];
        }

        private static string BuildKey(string title, int sectorId)
        {
            return $"{title.Trim()}::{sectorId}";
        }

        private sealed class TicketSeedItem
        {
            public string Title { get; set; } = string.Empty;
            public string Description { get; set; } = string.Empty;
            public int Category { get; set; }
            public int Priority { get; set; }
            public int SectorId { get; set; }
        }
    }
}
