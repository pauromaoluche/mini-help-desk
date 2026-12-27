using miniHelpDesk.Core.Entities.Enums;

namespace miniHelpDesk.Core.Entities
{
    public class Ticket : EntityBase
    {
        public string Title { get; private set; } = string.Empty;
        public string Description { get; private set; } = string.Empty;
        public TicketCategoryEnum Category { get; private set; }
        public TicketPriorityEnum Priority { get; private set; }
        public TicketStatusEnum Status { get; private set; } = TicketStatusEnum.Backlog;
        public int CreatedById { get; private set; }
        public User CreatedBy { get; private set; } = null!;
        public int? AssignedToId { get; private set; }
        public User? AssignedTo { get; private set; }
        public int SectorId { get; private set; }
        public Sector Sector { get; private set; } = null!;
        public int Progress { get; private set; } = 0;
        public List<TicketHistory> History { get; private set; } = [];
        public bool IsClosed => Status == TicketStatusEnum.Closed;

        private Ticket() { }

        public Ticket(
            string title,
            string description,
            TicketCategoryEnum category,
            TicketPriorityEnum priority,
            int createdById,
            int sectorId,
            int? assignedToId = null
            )
        {
            Title = title;
            Description = description;
            Category = category;
            Priority = priority;
            Status = TicketStatusEnum.Backlog;
            CreatedById = createdById;
            SectorId = sectorId;
            AssignedToId = assignedToId;
        }

        public bool UpdateStatus(TicketStatusEnum? status)
        {
            if (IsClosed || !status.HasValue || Status == status.Value)
                return false;

            Status = status.Value;
            return true;
        }

        public bool UpdateCategory(TicketCategoryEnum? category)
        {
            if (IsClosed || !category.HasValue || Category == category.Value)
                return false;
            Category = category.Value;
            return true;
        }

        public bool AssignTo(int? assignedToId)
        {
            if (IsClosed || AssignedToId == assignedToId)
                return false;

            AssignedToId = assignedToId;
            return true;
        }

        public bool UpdatePriority(TicketPriorityEnum? priority)
        {
            if (IsClosed || !priority.HasValue || Priority == priority.Value)
                return false;
            Priority = priority.Value;
            return true;
        }

        public bool UpdateSector(int? sectorId)
        {
            if (IsClosed || !sectorId.HasValue || SectorId == sectorId.Value)
                return false;

            SectorId = sectorId.Value;
            return true;
        }

        public bool UpdateProgress(int progress)
        {
            if (IsClosed || progress < 0 || progress > 100 || Progress == progress)
                return false;
            Progress = progress;
            return true;
        }

        public bool UpdateProgress(
            TicketStatusEnum? status = null,
            TicketCategoryEnum? category = null,
            TicketPriorityEnum? priority = null,
            int? sectorId = null,
            int? assignedToId = null,
            int? progress = null
            )
        {
                if (IsClosed) return false;

            var finalStatus = status ?? Status;
            var finalCategory = category ?? Category;
            var finalPriority = priority ?? Priority;
            var finalSectorId = sectorId ?? SectorId;
            var finalProgress = progress ?? Progress;

            var categoryUpdated = UpdateCategory(finalCategory);
            var priorityUpdated = UpdatePriority(finalPriority);
            var sectorUpdated = UpdateSector(finalSectorId);
            var progressUpdated = UpdateProgress(finalProgress);
            var assignedToUpdated = AssignTo(assignedToId);
            var statusUpdated = UpdateStatus(finalStatus);

            return statusUpdated || categoryUpdated || priorityUpdated || sectorUpdated || progressUpdated || assignedToUpdated;
        }
    }
}
