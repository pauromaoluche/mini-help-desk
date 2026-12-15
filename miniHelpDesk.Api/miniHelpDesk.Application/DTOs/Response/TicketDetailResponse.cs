namespace miniHelpDesk.Application.DTOs.Response
{
    public class TicketDetailResponse
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public ReferenceResponse Category { get; set; } = new();
        public ReferenceResponse Priority { get; set; } = new();
        public ReferenceResponse Status { get; set; } = new();
        public int CreatedById { get; set; }
        public UserReferenceResponse CreatedBy { get; set; } = new();
        public int? AssignedToId { get; set; }
        public UserReferenceResponse? AssignedTo { get; set; } = new();
        public ReferenceResponse Sector { get; set; } = new();
        public int Progress { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }

        public List<TicketHistoryResponse> History { get; set; } = new();

    }
}
