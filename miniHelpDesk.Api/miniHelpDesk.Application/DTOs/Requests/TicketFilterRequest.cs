using miniHelpDesk.Core.Entities.Enums;

namespace miniHelpDesk.Application.DTOs.Requests
{
    public class TicketFilterRequest
    {
        public string? Title { get; set; }
        public TicketStatusEnum? Status { get; set; }

        public TicketCategoryEnum? Category { get; set; }

        public TicketPriorityEnum? Priority { get; set; }

        public string? Assigned { get; set; }

        public int? SectorId { get; set; }

        public bool CreatedByMe { get; set; } = false;

        public TicketSortEnum SortBy { get; set; } = TicketSortEnum.Recent;
    }
}
