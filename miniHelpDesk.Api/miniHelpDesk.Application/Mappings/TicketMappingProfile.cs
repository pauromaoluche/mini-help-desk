using System.ComponentModel.DataAnnotations;
using System.Reflection;
using AutoMapper;
using miniHelpDesk.Application.DTOs.Requests;
using miniHelpDesk.Application.DTOs.Response;
using miniHelpDesk.Core.Entities;
using miniHelpDesk.Core.Entities.Enums;

namespace miniHelpDesk.Application.Mappings
{
    public class TicketMappingProfile : Profile
    {
        public TicketMappingProfile()
        {
            CreateMap<CreateTicketRequest, Ticket>();
            CreateMap<Ticket, TicketSummaryResponse>()
                .ForMember(dest => dest.Category,
                    opt => opt.MapFrom(src => ToReference((TicketCategoryEnum?)src.Category)))
                .ForMember(dest => dest.Priority,
                    opt => opt.MapFrom(src => ToReference((TicketPriorityEnum?)src.Priority)))
                .ForMember(dest => dest.Status,
                    opt => opt.MapFrom(src => ToReference((TicketStatusEnum?)src.Status)))
                .ForMember(dest => dest.Sector,
                    opt => opt.MapFrom(src => src.Sector))
                .ForMember(dest => dest.AssignedTo,
                    opt => opt.MapFrom(src => src.AssignedTo))
                .ForMember(dest => dest.CreatedBy,
                    opt => opt.MapFrom(src => src.CreatedBy));
            CreateMap<User, UserReferenceResponse>();
            CreateMap<Sector, ReferenceResponse>();
            CreateMap<Ticket, TicketDetailResponse>()
                .ForMember(dest => dest.Category,
                    opt => opt.MapFrom(src => ToReference((TicketCategoryEnum?)src.Category)))
                .ForMember(dest => dest.Priority,
                    opt => opt.MapFrom(src => ToReference((TicketPriorityEnum?)src.Priority)))
                .ForMember(dest => dest.Status,
                    opt => opt.MapFrom(src => ToReference((TicketStatusEnum?)src.Status)))
                .ForMember(dest => dest.CreatedBy,
                    opt => opt.MapFrom(src => src.CreatedBy))
                .ForMember(dest => dest.AssignedTo,
                    opt => opt.MapFrom(src => src.AssignedTo))
                .ForMember(dest => dest.Sector,
                    opt => opt.MapFrom(src => new ReferenceResponse
                    {
                        Id = src.Sector.Id,
                        Name = src.Sector.Name
                    }));

            CreateMap<TicketHistory, TicketHistoryResponse>()
                .ForMember(dest => dest.ChangedBy, opt => opt.MapFrom(src => src.ChangedBy))
                .ForMember(dest => dest.OldAssignedTo, opt => opt.MapFrom(src => src.OldAssignedTo))
                .ForMember(dest => dest.NewAssignedTo, opt => opt.MapFrom(src => src.NewAssignedTo))
                .ForMember(dest => dest.OldStatus, opt => opt.MapFrom(src => ToReference(src.OldStatus)))
                .ForMember(dest => dest.NewStatus, opt => opt.MapFrom(src => ToReference(src.NewStatus)))
                .ForMember(dest => dest.OldCategory, opt => opt.MapFrom(src => ToReference(src.OldCategory)))
                .ForMember(dest => dest.NewCategory, opt => opt.MapFrom(src => ToReference(src.NewCategory)))
                .ForMember(dest => dest.OldPriority, opt => opt.MapFrom(src => ToReference(src.OldPriority)))
                .ForMember(dest => dest.NewPriority, opt => opt.MapFrom(src => ToReference(src.NewPriority)));
        }

        private static ReferenceResponse? ToReference<TEnum>(TEnum? value) where TEnum : struct, Enum
        {
            if (!value.HasValue)
            {
                return null;
            }

            var enumValue = value.Value;
            var member = typeof(TEnum).GetMember(enumValue.ToString()).FirstOrDefault();
            var displayName = member?.GetCustomAttribute<DisplayAttribute>()?.GetName();

            return new ReferenceResponse
            {
                Id = Convert.ToInt32(enumValue),
                Name = displayName ?? enumValue.ToString()
            };
        }
    }
}
