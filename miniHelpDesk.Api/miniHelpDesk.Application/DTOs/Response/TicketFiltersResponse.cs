namespace miniHelpDesk.Application.DTOs.Response
{
    public class TicketFiltersResponse
    {
        public List<EnumFilterOptionResponse> Statuses { get; set; } = new List<EnumFilterOptionResponse>();
        public List<EnumFilterOptionResponse> Categories { get; set; } = new List<EnumFilterOptionResponse>();
        public List<EnumFilterOptionResponse> Priorities { get; set; } = new List<EnumFilterOptionResponse>();
        public List<EnumFilterOptionResponse> SortOptions { get; set; } = new List<EnumFilterOptionResponse>();
    }
}
