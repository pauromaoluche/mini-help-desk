using System.ComponentModel.DataAnnotations;

namespace miniHelpDesk.Core.Entities.Enums
{
    public enum TicketPriorityEnum
    {
        [Display(Name = "Baixa")]
        Low,
        [Display(Name = "Média")]
        Medium,
        [Display(Name = "Alta")]
        High,
        [Display(Name = "Crítica")]
        Critical
    }
}
