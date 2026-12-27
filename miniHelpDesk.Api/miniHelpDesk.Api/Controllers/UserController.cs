using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using miniHelpDesk.Api.Contracts;
using miniHelpDesk.Application.DTOs.Requests;
using miniHelpDesk.Application.DTOs.Response;
using miniHelpDesk.Application.Interfaces;

namespace miniHelpDesk.Api.Controllers
{
    [Authorize]
    [Route("api/users")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly IUserService _userService;

        public UserController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var response = await _userService.GetAllAsync();
            return Ok(ApiResponse<List<UserSummaryResponse>>.Ok(response, "Usuários listados com sucesso."));
        }

        [HttpGet("sector/{id}")]
        public async Task<IActionResult> GetBySector([FromRoute] int id)
        {
            var response = await _userService.GetBySectorAsync(id);
            return Ok(ApiResponse<List<UserSummaryResponse>>.Ok(response, "Usuários do setor listados com sucesso."));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById([FromRoute] int id)
        {
            var response = await _userService.GetByIdAsync(id);

            if (response == null)
                return NotFound(ApiResponse<object>.Fail("user_not_found", "Usuário não encontrado."));

            return Ok(ApiResponse<UserDetailResponse>.Ok(response, "Usuário encontrado com sucesso."));
        }

        [HttpGet("me")]
        public async Task<IActionResult> GetMe()
        {
            var response = await _userService.GetMeAsync();

            if (response == null)
                return NotFound(ApiResponse<object>.Fail("user_not_found", "Usuário não encontrado."));

            return Ok(ApiResponse<UserDetailResponse>.Ok(response, "Usuário encontrado com sucesso."));
        }

        [Authorize(Roles = "Admin, Manager")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateUserRequest data)
        {
            var response = await _userService.CreateAsync(data);

            return Ok(ApiResponse<UserSummaryResponse>.Ok(response, "Usuário criado com sucesso."));
        }

        [Authorize(Roles = "Admin, Manager")]
        [HttpPut("{id}")]
        public async Task<IActionResult> Update([FromRoute] int id, [FromBody] UpdateUserRequest data)
        {
            var response = await _userService.UpdateAsync(id, data);
            return Ok(ApiResponse<UserSummaryResponse>.Ok(response, "Usuário atualizado com sucesso."));
        }

        [HttpPut("me")]
        public async Task<IActionResult> UpdateMe([FromBody] UpdateUserRequest data)
        {
            var response = await _userService.UpdateMeAsync(data);
            return Ok(ApiResponse<UserSummaryResponse>.Ok(response, "Usuário atualizado com sucesso."));
        }

        [Authorize(Roles = "Admin, Manager")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete([FromRoute] int id)
        {
            var deleted = await _userService.DeleteAsync(id);
            if (!deleted)
                return StatusCode(StatusCodes.Status500InternalServerError,
                    ApiResponse<object>.Fail("user_not_deleted", "Não foi possível excluir o usuário."));

            return Ok(ApiResponse<bool>.Ok(deleted, "Usuário excluído com sucesso."));
        }
    }
}
