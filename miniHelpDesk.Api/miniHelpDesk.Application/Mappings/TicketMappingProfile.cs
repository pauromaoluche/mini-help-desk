using AutoMapper;
using miniHelpDesk.Application.DTOs.Requests;
using miniHelpDesk.Application.DTOs.Response;
using miniHelpDesk.Core.Entities;

namespace miniHelpDesk.Application.Mappings
{
    public class TicketMappingProfile : Profile
    {
        public TicketMappingProfile()
        {
            CreateMap<CreateTicketRequest, Ticket>();
            CreateMap<Ticket, TicketSummaryResponse>()
                    .ForMember(dest => dest.CreatedByName,
                        opt => opt.MapFrom(src => src.CreatedBy != null ? src.CreatedBy.Name : string.Empty))
                    .ForMember(dest => dest.AssignedToName,
                        opt => opt.MapFrom(src => src.AssignedTo != null ? src.AssignedTo.Name : null));
            CreateMap<User, UserReferenceResponse>();
            CreateMap<Ticket, TicketDetailResponse>()
                .ForMember(dest => dest.CreatedBy,
                    opt => opt.MapFrom(src => src.CreatedBy))
                .ForMember(dest => dest.AssignedTo,
                    opt => opt.MapFrom(src => src.AssignedTo));

            CreateMap<TicketHistory, TicketHistoryResponse>()
                .ForMember(dest => dest.ChangedByName, opt => opt.MapFrom(src => src.ChangedBy.Name));
        }
    }
}
