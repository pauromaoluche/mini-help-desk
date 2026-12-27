using miniHelpDesk.Core.Entities;
using miniHelpDesk.Core.Entities.Enums;
using miniHelpDesk.Core.Filters;
using miniHelpDesk.Core.Interface;
using miniHelpDesk.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace miniHelpDesk.Infrastructure.Repositories
{
    public class TicketRepository : ITicketRepository
    {
        private readonly AppDbContext _ticketDbContext;

        public TicketRepository(AppDbContext ticketDbContext)
        {
            _ticketDbContext = ticketDbContext;
        }

        public async Task<List<Ticket>> GetAllAsync(TicketFilter filters)
        {
            var query = _ticketDbContext.Tickets
                .Include(t => t.AssignedTo)
                .Include(t => t.Sector)
                .Include(t => t.CreatedBy)
                .AsQueryable();

            if (filters.Status.HasValue)
            {
                query = query.Where(t => t.Status == filters.Status.Value);
            }

            if (filters.Category.HasValue)
            {
                query = query.Where(t => t.Category == filters.Category.Value);
            }

            if (filters.Priority.HasValue)
            {
                query = query.Where(t => t.Priority == filters.Priority.Value);
            }

            if (filters.OnlyUnassigned)
            {
                query = query.Where(t => t.AssignedToId == null);
            }
            else if (filters.AssignedToId.HasValue)
            {
                query = query.Where(t => t.AssignedToId == filters.AssignedToId.Value);
            }

            if (filters.Sectors != null && filters.Sectors.Any())
            {
                query = query.Where(t => filters.Sectors.Contains(t.SectorId));
            }

            return await ApplySort(query, filters.SortBy).ToListAsync();
        }

        public async Task<Ticket?> GetByIdAsync(int id)
        {
            return await _ticketDbContext.Tickets
                .Include(t => t.CreatedBy)
                .Include(t => t.AssignedTo)
                .Include(t => t.Sector)
                .Include(t => t.History)
                    .ThenInclude(h => h.ChangedBy)
                .FirstOrDefaultAsync(t => t.Id == id);
        }

        public async Task<List<Ticket>> GetByUserIdAsync(int userId, TicketFilter? filters = null)
        {
            var query = _ticketDbContext.Tickets
                .Include(t => t.AssignedTo)
                .Include(t => t.Sector)
                .Include(t => t.CreatedBy)
                .AsQueryable();

            if (filters?.Status.HasValue == true)
            {
                query = query.Where(t => t.Status == filters.Status.Value);
            }

            if (filters?.Category.HasValue == true)
            {
                query = query.Where(t => t.Category == filters.Category.Value);
            }

            if (filters?.Priority.HasValue == true)
            {
                query = query.Where(t => t.Priority == filters.Priority.Value);
            }

            if (filters?.CreatedByMe == true)
            {
                query = query.Where(t => t.CreatedById == userId);
            }
            else
            {
                query = query.Where(t => t.AssignedToId == userId);
            }

            if (!string.IsNullOrWhiteSpace(filters?.Title))
            {
                var search = filters.Title.Trim();
                var idText = search.StartsWith('#') ? search[1..] : search;
                var hasId = int.TryParse(idText, out var ticketId) && ticketId > 0;
                query = query.Where(t => t.Title.Contains(search) || (hasId && t.Id == ticketId));
            }

            if (filters?.SortBy == TicketSortEnum.Recent)
            {
                query = query.OrderByDescending(t => t.CreatedAt).ThenByDescending(t => t.Id);
            }
            else if (filters?.SortBy == TicketSortEnum.Oldest)
            {
                query = query.OrderBy(t => t.CreatedAt).ThenBy(t => t.Id);
            }
            else if (filters?.SortBy == TicketSortEnum.HeightPriority)
            {
                query = query.OrderByDescending(t => t.Priority).ThenByDescending(t => t.UpdatedAt).ThenByDescending(t => t.Id);
            }
            else if (filters?.SortBy == TicketSortEnum.LowPriority)
            {
                query = query.OrderBy(t => t.Priority).ThenByDescending(t => t.UpdatedAt).ThenByDescending(t => t.Id);
            }
            else if (filters?.SortBy == TicketSortEnum.HeightProgress)
            {
                query = query.OrderByDescending(t => t.Progress).ThenByDescending(t => t.UpdatedAt).ThenByDescending(t => t.Id);
            }
            else if (filters?.SortBy == TicketSortEnum.LowProgress)
            {
                query = query.OrderBy(t => t.Progress).ThenByDescending(t => t.UpdatedAt).ThenByDescending(t => t.Id);
            }

            return await ApplySort(query, filters?.SortBy ?? TicketSortEnum.Recent).ToListAsync();
        }

        private static IOrderedQueryable<Ticket> ApplySort(IQueryable<Ticket> query, TicketSortEnum sortBy)
        {
            return sortBy switch
            {
                TicketSortEnum.Oldest => query.OrderBy(t => t.UpdatedAt).ThenBy(t => t.Id),
                TicketSortEnum.HeightPriority => query.OrderByDescending(t => t.Priority).ThenByDescending(t => t.UpdatedAt).ThenByDescending(t => t.Id),
                TicketSortEnum.LowPriority => query.OrderBy(t => t.Priority).ThenByDescending(t => t.UpdatedAt).ThenByDescending(t => t.Id),
                TicketSortEnum.HeightProgress => query.OrderByDescending(t => t.Progress).ThenByDescending(t => t.UpdatedAt).ThenByDescending(t => t.Id),
                TicketSortEnum.LowProgress => query.OrderBy(t => t.Progress).ThenByDescending(t => t.UpdatedAt).ThenByDescending(t => t.Id),
                _ => query.OrderByDescending(t => t.UpdatedAt).ThenByDescending(t => t.Id)
            };
        }

        public async Task<Ticket> CreateAsync(Ticket ticket)
        {
            await _ticketDbContext.Tickets.AddAsync(ticket);
            await _ticketDbContext.SaveChangesAsync();
            return ticket;
        }

        public async Task<Ticket> UpdateAsync(Ticket ticket)
        {
            await _ticketDbContext.SaveChangesAsync();
            return ticket;
        }

        public async Task AddHistoryAsync(TicketHistory ticketHistory)
        {
            await _ticketDbContext.TicketHistories.AddAsync(ticketHistory);
        }

        public async Task SaveChangesAsync()
        {
            await _ticketDbContext.SaveChangesAsync();
        }
    }
}
