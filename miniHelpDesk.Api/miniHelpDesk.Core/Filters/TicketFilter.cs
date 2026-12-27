using miniHelpDesk.Core.Entities.Enums;

namespace miniHelpDesk.Core.Filters
{
    public class TicketFilter
    {
        public string? Title { get; set; }
        public TicketStatusEnum? Status { get; set; }

        public TicketCategoryEnum? Category { get; set; }

        public TicketPriorityEnum? Priority { get; set; }

        public int? AssignedToId { get; set; }

        public bool OnlyUnassigned { get; set; }

        public List<int> Sectors { get; set; } = new List<int>();

        public bool CreatedByMe { get; set; } = false;

        public TicketSortEnum SortBy { get; set; } = TicketSortEnum.Recent;
    }
}
