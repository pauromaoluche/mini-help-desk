namespace miniHelpDesk.Application.DTOs.Response
{
    public class MyTicketResumeResponse
    {
        public int Total { get; set; } = 0;

        public MyTicketResumeItemResponse InitialBacklog { get; set; } = new MyTicketResumeItemResponse();
        public MyTicketResumeItemResponse Backlog { get; set; } = new MyTicketResumeItemResponse();
        public MyTicketResumeItemResponse Paused { get; set; } = new MyTicketResumeItemResponse();
        public MyTicketResumeItemResponse InProgress { get; set; } = new MyTicketResumeItemResponse();
        public MyTicketResumeItemResponse Resolved { get; set; } = new MyTicketResumeItemResponse();
        public MyTicketResumeItemResponse Closed { get; set; } = new MyTicketResumeItemResponse();
    }
}
