using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using miniHelpDesk.Api.Contracts;
using miniHelpDesk.Application.DTOs.Requests;
using miniHelpDesk.Application.DTOs.Response;
using miniHelpDesk.Application.Interfaces;

namespace miniHelpDesk.Api.Controllers
{
    [Authorize]
    [Route("api/tickets")]
    [ApiController]
    public class TicketController : ControllerBase
    {
        private readonly ITicketService _ticketService;

        public TicketController(ITicketService ticketService)
        {
            _ticketService = ticketService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] TicketFilterRequest filters)
        {
            var response = await _ticketService.GetAllAsync(filters);

            return Ok(ApiResponse<List<TicketSummaryResponse>>.Ok(response, "Chamados listados com sucesso."));
        }

        [HttpGet("me/summary")]
        public async Task<IActionResult> GetMyTickets([FromQuery] TicketFilterRequest filters)
        {
            var response = await _ticketService.GetMyTicketsAsync(filters);

            return Ok(ApiResponse<List<TicketSummaryResponse>>.Ok(response, "Seus chamados foram listados com sucesso."));
        }

        [HttpGet("me/resume")]
        public async Task<IActionResult> GetMyTicketsResume([FromQuery] bool createdByMe = false)
        {
            var response = await _ticketService.GetMyTicketsResumeAsync(createdByMe);

            return Ok(ApiResponse<MyTicketResumeResponse>.Ok(response, "Resumo dos chamados obtido com sucesso."));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> Get([FromRoute] int id)
        {
            var response = await _ticketService.GetByIdAsync(id);

            return Ok(ApiResponse<TicketDetailResponse>.Ok(response, "Chamado encontrado com sucesso."));
        }

        [Authorize(Roles = "Admin,Manager")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateTicketRequest data)
        {
            var response = await _ticketService.CreateAsync(data);

            return Ok(ApiResponse<TicketSummaryResponse>.Ok(response, "Chamado criado com sucesso."));
        }

        [HttpPatch("{id}/progress")]
        public async Task<IActionResult> UpdateTicketProgress([FromRoute] int id, [FromBody] UpdateTicketProgressRequest data)
        {
            var response = await _ticketService.UpdateTicketProgressAsync(id, data);

            return Ok(ApiResponse<TicketDetailResponse>.Ok(response, "Progresso do chamado atualizado com sucesso."));
        }

        [HttpPatch("{id}/transfer")]
        public async Task<IActionResult> TransferTicket([FromRoute] int id, [FromBody] TransferTicketRequest data)
        {
            var response = await _ticketService.TransferTicketAsync(id, data);
            return Ok(ApiResponse<TicketSummaryResponse>.Ok(response, "Chamado transferido com sucesso."));
        }

        [HttpPatch("{id}/assign")]
        public async Task<IActionResult> Assign([FromRoute] int id)
        {
            var response = await _ticketService.AssignAsync(id);
            return Ok(ApiResponse<TicketSummaryResponse>.Ok(response, "Chamado atribuído com sucesso."));
        }

        [HttpGet("filters")]
        public async Task<IActionResult> Filters()
        {
            var response = await _ticketService.GetFiltersAsync();
            return Ok(ApiResponse<TicketFiltersResponse>.Ok(response, "Filtros obtidos com sucesso."));
        }
    }
}
