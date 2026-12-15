namespace miniHelpDesk.Application.DTOs.Response
{
    public class TicketHistoryResponse
    {
        public int Id { get; set; }
        public UserReferenceResponse ChangedBy { get; set; } = new();
        public UserReferenceResponse? OldAssignedTo { get; set; } = new();
        public UserReferenceResponse? NewAssignedTo { get; set; } = new();
        public ReferenceResponse? OldStatus { get; set; } = new();
        public ReferenceResponse? NewStatus { get; set; } = new();
        public ReferenceResponse? OldCategory { get; set; } = new();
        public ReferenceResponse? NewCategory { get; set; } = new();
        public ReferenceResponse? OldPriority { get; set; } = new();
        public ReferenceResponse? NewPriority { get; set; } = new();

        public string? Comment { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}
