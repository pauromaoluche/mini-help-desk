using System.ComponentModel.DataAnnotations;

namespace miniHelpDesk.Core.Entities.Enums
{
    public enum TicketStatusEnum
    {
        [Display(Name = "Backlog")]
        Backlog,
        [Display(Name = "Backlog do Usuário")]
        UserBacklog,
        [Display(Name = "Pausada")]
        Paused,
        [Display(Name = "Em Progresso")]
        InProgress,
        [Display(Name = "Resolvida")]
        Resolved,
        [Display(Name = "Fechada")]
        Closed
    }
}
