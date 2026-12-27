using AutoMapper;
using Microsoft.AspNetCore.Http;
using miniHelpDesk.Application.common;
using miniHelpDesk.Application.DTOs.Requests;
using miniHelpDesk.Application.DTOs.Response;
using miniHelpDesk.Application.Interfaces;
using miniHelpDesk.Core.Entities;
using miniHelpDesk.Core.Entities.Enums;
using miniHelpDesk.Core.Filters;
using miniHelpDesk.Core.Interface;
using System.ComponentModel.DataAnnotations;
using System.Reflection;
using System.Security.Claims;

namespace miniHelpDesk.Application.Services
{
    public class TicketService : ITicketService
    {
        private readonly ITicketRepository _ticketRepository;
        private readonly IUserRepository _userRepository;
        private readonly ISectorRepository _sectorRepository;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IMapper _mapper;

        public TicketService(
            ITicketRepository ticketRepository,
            IHttpContextAccessor httpContextAccessor,
            IMapper mapper,
            IUserRepository userRepository,
            ISectorRepository sectorRepository)
        {
            _ticketRepository = ticketRepository;
            _httpContextAccessor = httpContextAccessor;
            _mapper = mapper;
            _userRepository = userRepository;
            _sectorRepository = sectorRepository;

        }

        public async Task<List<TicketSummaryResponse>> GetAllAsync(TicketFilterRequest filters)
        {
            var (assignedToId, onlyUnassigned) = ParseAssignedFilter(filters.Assigned);

            var ticketFilter = new TicketFilter
            {
                Status = filters.Status,
                Category = filters.Category,
                Priority = filters.Priority,
                AssignedToId = assignedToId,
                OnlyUnassigned = onlyUnassigned,
                SortBy = filters.SortBy
            };

            if (GetLoggedUserRole() != UserRoleEnum.Admin)
            {
                var userId = GetCurrentUserId();
                var user = await _userRepository.GetByIdAsync(userId);
                if (user == null)
                    throw new ApiException(404, "user_not_found", "User not found.");
                ticketFilter.Sectors = user.Sectors.Select(s => s.Id).ToList();
            } else if (GetLoggedUserRole() == UserRoleEnum.Admin && filters.SectorId.HasValue) 
            {
                ticketFilter.Sectors = new List<int> { filters.SectorId.Value };
            }

            var tickets = await _ticketRepository.GetAllAsync(ticketFilter);
            return _mapper.Map<List<TicketSummaryResponse>>(tickets);
        }

        private static (int? AssignedToId, bool OnlyUnassigned) ParseAssignedFilter(string? assigned)
        {
            if (string.IsNullOrWhiteSpace(assigned) || assigned.Equals("all", StringComparison.OrdinalIgnoreCase))
            {
                return (null, false);
            }

            if (assigned.Equals("empty", StringComparison.OrdinalIgnoreCase))
            {
                return (null, true);
            }

            if (int.TryParse(assigned, out var assignedToId) && assignedToId > 0)
            {
                return (assignedToId, false);
            }

            throw new ApiException(400, "invalid_assigned_filter", "Assigned filter must be 'all', 'empty' or a valid user id.");
        }

        public async Task<List<TicketSummaryResponse>> GetMyTicketsAsync(TicketFilterRequest filters)
        {
            var userId = GetCurrentUserId();

            var ticketFilter = new TicketFilter
            {
                Title = filters.Title,
                Status = filters.Status,
                Category = filters.Category,
                Priority = filters.Priority,
                CreatedByMe = filters.CreatedByMe,
                SortBy = filters.SortBy
            };

            var tickets = await _ticketRepository.GetByUserIdAsync(userId, ticketFilter);

            return _mapper.Map<List<TicketSummaryResponse>>(tickets);
        }

        public async Task<MyTicketResumeResponse> GetMyTicketsResumeAsync(bool createdByMe = false)
        {
            var userId = GetCurrentUserId();

            var tickets = await _ticketRepository.GetByUserIdAsync(userId, new TicketFilter { CreatedByMe = createdByMe });

            var backlog = tickets.Count(ticket => ticket.Status == TicketStatusEnum.Backlog);
            var userBacklog = tickets.Count(ticket => ticket.Status == TicketStatusEnum.UserBacklog);
            var paused = tickets.Count(ticket => ticket.Status == TicketStatusEnum.Paused);
            var inProgress = tickets.Count(ticket => ticket.Status == TicketStatusEnum.InProgress);
            var resolved = tickets.Count(ticket => ticket.Status == TicketStatusEnum.Resolved);
            var closed = tickets.Count(ticket => ticket.Status == TicketStatusEnum.Closed);

            return new MyTicketResumeResponse
            {
                Total = tickets.Count,
                InitialBacklog = new MyTicketResumeItemResponse
                {
                    Value = (int)TicketStatusEnum.Backlog,
                    Name = GetDisplayName(TicketStatusEnum.Backlog),
                    Qtd = backlog
                },
                Backlog = new MyTicketResumeItemResponse
                {
                    Value = (int)TicketStatusEnum.UserBacklog,
                    Name = GetDisplayName(TicketStatusEnum.UserBacklog),
                    Qtd = userBacklog
                },
                Paused = new MyTicketResumeItemResponse
                {
                    Value = (int)TicketStatusEnum.Paused,
                    Name = GetDisplayName(TicketStatusEnum.Paused),
                    Qtd = paused
                },
                InProgress = new MyTicketResumeItemResponse
                {
                    Value = (int)TicketStatusEnum.InProgress,
                    Name = GetDisplayName(TicketStatusEnum.InProgress),
                    Qtd = inProgress
                },
                Resolved = new MyTicketResumeItemResponse
                {
                    Value = (int)TicketStatusEnum.Resolved,
                    Name = GetDisplayName(TicketStatusEnum.Resolved),
                    Qtd = resolved
                },
                Closed = new MyTicketResumeItemResponse
                {
                    Value = (int)TicketStatusEnum.Closed,
                    Name = GetDisplayName(TicketStatusEnum.Closed),
                    Qtd = closed
                }
            };
        }

        public async Task<TicketDetailResponse> GetByIdAsync(int id)
        {
            var ticket = await _ticketRepository.GetByIdAsync(id);
            if (ticket == null)
                throw new ApiException(404, "ticket_not_found", "Chamado não encontrado.");

            return _mapper.Map<TicketDetailResponse>(ticket);
        }

        public async Task<TicketSummaryResponse> CreateAsync(CreateTicketRequest data)
        {
            var userId = GetCurrentUserId();

            var sector = await _sectorRepository.GetByIdAsync(data.SectorId);
            if (sector == null)
                throw new ApiException(404, "sector_not_found", "Sector not found.");

            var ticket = new Ticket(
               data.Title,
               data.Description,
               data.Category,
               data.Priority,
               userId,
               data.SectorId
            );

            await _ticketRepository.CreateAsync(ticket);
            var createdTicket = await _ticketRepository.GetByIdAsync(ticket.Id);

            return _mapper.Map<TicketSummaryResponse>(createdTicket);
        }

        public async Task<TicketDetailResponse> UpdateTicketProgressAsync(int id, UpdateTicketProgressRequest data)
        {
            var ticket = await _ticketRepository.GetByIdAsync(id);


            if (ticket == null)
                throw new ApiException(404, "ticket_not_found", "Ticket not found.");

            EnsureTicketIsOpen(ticket);
            var oldStatus = ticket.Status;
            var oldCategory = ticket.Category;
            var oldPriority = ticket.Priority;
            var oldProgress = ticket.Progress;
            var oldAssignedToId = ticket.AssignedToId;

            var updated = ticket.UpdateProgress(data.Status, data.Category, data.Priority, ticket.SectorId, ticket.AssignedToId, data.Progress);

            if (!updated)
                throw new ApiException(400, "ticket_not_updated", "No changes were made to the ticket.");

            await CreateHistory(ticket, oldAssignedToId, oldStatus, oldCategory, oldPriority, oldProgress, data.Comment);
            await _ticketRepository.UpdateAsync(ticket);

            return await GetByIdAsync(id);
        }

        public async Task<TicketSummaryResponse> TransferTicketAsync(int id, TransferTicketRequest data)
        {
            var ticket = await _ticketRepository.GetByIdAsync(id);

            if (ticket == null)
                throw new ApiException(404, "ticket_not_found", "Ticket not found.");

            EnsureTicketIsOpen(ticket);
            var oldCategory = ticket.Category;
            var oldPriority = ticket.Priority;

            var userRole = GetLoggedUserRole();
            var currentUserId = GetCurrentUserId();

            if (userRole == UserRoleEnum.User)
            {
                if (ticket.AssignedToId != currentUserId)
                {
                    throw new ApiException(403, "forbidden_transfer", "Você não tem permissão para transferir um atendimento que não está atribuído a você.");
                }
            }

            var oldAssignedToId = ticket.AssignedToId;
            var oldStatus = ticket.Status;

            int? newAssignedId = null;

            if (data.NewAssignedToId.HasValue)
            {
                if (data.NewAssignedToId.Value > 0)
                {
                    var newAssigned = await _userRepository.GetByIdAsync(data.NewAssignedToId.Value);

                    if (newAssigned == null)
                        throw new ApiException(404, "user_not_found", "User not found.");

                    if (ticket.AssignedToId == newAssigned.Id)
                        throw new ApiException(400, "ticket_already_assigned", "Ticket is already assigned to this user");

                    newAssignedId = newAssigned.Id;
                }
                else
                {
                    newAssignedId = null;
                }
            }

            int targetSectorId = ticket.SectorId;
            if (data.SectorId.HasValue && data.SectorId.Value > 0)
            {
                var sector = await _sectorRepository.GetByIdAsync(data.SectorId.Value);
                if (sector == null)
                    throw new ApiException(404, "sector_not_found", "Sector not found.");

                targetSectorId = data.SectorId.Value;
            }

            var updated = ticket.UpdateProgress(
                status: TicketStatusEnum.Backlog,
                category: data.Category,
                priority: data.Priority,
                sectorId: targetSectorId,
                assignedToId: newAssignedId
            );

            if (!updated)
                throw new ApiException(400, "ticket_not_updated", "No changes were made to the ticket");

            await CreateHistory(ticket, oldAssignedToId, oldStatus, oldCategory, oldPriority, ticket.Progress, data.Comment);

            await _ticketRepository.SaveChangesAsync();

            var updatedTicket = await _ticketRepository.GetByIdAsync(id)
                ?? throw new ApiException(404, "ticket_not_found", "Chamado não encontrado.");
            return _mapper.Map<TicketSummaryResponse>(updatedTicket);
        }

        public async Task<TicketSummaryResponse> AssignAsync(int id)
        {
            var ticket = await _ticketRepository.GetByIdAsync(id);

            if (ticket == null)
                throw new ApiException(404, "ticket_not_found", "Ticket not found.");

            EnsureTicketIsOpen(ticket);
            if (ticket.AssignedToId != null)
                throw new ApiException(400, "ticket_already_assigned", "Ticket is already assigned.");

            var userId = GetCurrentUserId();

            var oldAssignedToId = ticket.AssignedToId;
            var oldStatus = ticket.Status;
            var oldCategory = ticket.Category;
            var oldPriority = ticket.Priority;

            var assigned = ticket.AssignTo(userId);

            if (!assigned)
                throw new ApiException(400, "ticket_already_assigned", "Ticket is already assigned.");
            ticket.UpdateStatus(TicketStatusEnum.UserBacklog);

            await CreateHistory(ticket, oldAssignedToId, oldStatus, oldCategory, oldPriority, ticket.Progress);
            await _ticketRepository.SaveChangesAsync();

            var updatedTicket = await _ticketRepository.GetByIdAsync(id)
                ?? throw new ApiException(404, "ticket_not_found", "Chamado não encontrado.");
            return _mapper.Map<TicketSummaryResponse>(updatedTicket);
        }

        public Task<TicketFiltersResponse> GetFiltersAsync()
        {
            var response = new TicketFiltersResponse
            {
                Statuses = BuildEnumOptions<TicketStatusEnum>(),
                Categories = BuildEnumOptions<TicketCategoryEnum>(),
                Priorities = BuildEnumOptions<TicketPriorityEnum>(),
                SortOptions = BuildEnumOptions<TicketSortEnum>()
            };

            return Task.FromResult(response);
        }

        private static List<EnumFilterOptionResponse> BuildEnumOptions<TEnum>() where TEnum : struct, Enum
        {
            return Enum.GetValues<TEnum>()
                .Select(value => new EnumFilterOptionResponse
                {
                    Value = Convert.ToInt32(value),
                    Name = GetDisplayName(value)
                })
                .ToList();
        }

        private static string GetDisplayName<TEnum>(TEnum value) where TEnum : struct, Enum
        {
            var member = typeof(TEnum).GetMember(value.ToString()).FirstOrDefault();
            var displayAttribute = member?.GetCustomAttribute<DisplayAttribute>();

            return displayAttribute?.GetName() ?? value.ToString();
        }

        public Task SaveChangesAsync()
        {
            return _ticketRepository.SaveChangesAsync();
        }

        private static void EnsureTicketIsOpen(Ticket ticket)
        {
            if (ticket.IsClosed)
                throw new ApiException(409, "ticket_closed", "Este chamado está fechado e não pode ser alterado.");
        }

        private async Task CreateHistory(
            Ticket ticket,
            int? oldAssignedToId,
            TicketStatusEnum? oldStatus,
            TicketCategoryEnum? oldCategory,
            TicketPriorityEnum? oldPriority,
            int? oldProgress,
            string? comment = null)
        {
            var history = new TicketHistory(
                ticket.Id,
                GetCurrentUserId(),
                oldAssignedToId,
                ticket.AssignedToId,
                oldStatus,
                ticket.Status,
                oldCategory,
                ticket.Category,
                oldPriority,
                ticket.Priority,
                oldProgress,
                ticket.Progress,
                comment);

            await _ticketRepository.AddHistoryAsync(history);
        }

        private int GetCurrentUserId()
        {
            var userRequest = _httpContextAccessor.HttpContext?.User;
            var idClaim = userRequest?.FindFirst("id")?.Value;

            int.TryParse(idClaim, out var userId);
            return userId;
        }

        private UserRoleEnum GetLoggedUserRole()
        {
            var userRequest = _httpContextAccessor.HttpContext?.User;

            var roleClaim = userRequest?.FindFirst(ClaimTypes.Role)?.Value ?? userRequest?.FindFirst("role")?.Value;

            if (Enum.TryParse<UserRoleEnum>(roleClaim, true, out var loggedUserRole))
            {
                return loggedUserRole;
            }

            return UserRoleEnum.User;
        }
    }
}
