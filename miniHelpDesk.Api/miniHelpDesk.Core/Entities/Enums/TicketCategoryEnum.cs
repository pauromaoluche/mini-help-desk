using System.ComponentModel.DataAnnotations;

namespace miniHelpDesk.Core.Entities.Enums
{
    public enum TicketCategoryEnum
    {
        [Display(Name = "Bug")]
        Bug,

        [Display(Name = "Nova funcionalidade")]
        Feature,

        [Display(Name = "Melhoria")]
        Improvement,

        [Display(Name = "Manutenção")]
        Maintenance
    }
}
