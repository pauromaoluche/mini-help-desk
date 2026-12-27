using System.ComponentModel.DataAnnotations;
namespace miniHelpDesk.Core.Entities.Enums
{
    public enum TicketSortEnum
    {
        [Display(Name = "Mais Recentes")]
        Recent,
        [Display(Name = "Mais Antigos")]
        Oldest,
        [Display(Name = "Maior Prioridade")]
        HeightPriority,
        [Display(Name = "Menor Prioridade")]
        LowPriority,
        [Display(Name = "Maior Progresso")]
        HeightProgress,
        [Display(Name = "Menor Progresso")]
        LowProgress,
    }
}
