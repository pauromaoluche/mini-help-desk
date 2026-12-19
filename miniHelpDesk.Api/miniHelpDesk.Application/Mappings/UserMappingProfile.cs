using AutoMapper;
using miniHelpDesk.Application.DTOs.Requests;
using miniHelpDesk.Application.DTOs.Response;
using miniHelpDesk.Core.Entities;

namespace miniHelpDesk.Application.Mappings
{
    public class UserMappingProfile : Profile
    {
        public UserMappingProfile()
        {
            CreateMap<CreateUserRequest, User>();
            CreateMap<User, UserSummaryResponse>();

            CreateMap<User, UserDetailResponse>()
                .ForMember(dest => dest.Sectors, opt => opt.MapFrom(src => src.Sectors.Select(s => new SectorSummaryResponse { Id = s.Id, Name = s.Name }).ToList()));

            CreateMap<UpdateUserRequest, User>()
                .ForMember(dest => dest.Password, opt => opt.Ignore())
                .ForAllMembers(opt =>
                    opt.Condition((src, dest, srcMember) => srcMember != null));
                    }
    }
}
