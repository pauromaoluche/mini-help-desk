using AutoMapper;
using Microsoft.AspNetCore.Http;
using miniHelpDesk.Application.common;
using miniHelpDesk.Application.DTOs.Requests;
using miniHelpDesk.Application.DTOs.Response;
using miniHelpDesk.Application.Services;
using miniHelpDesk.Core.Entities;
using miniHelpDesk.Core.Entities.Enums;
using miniHelpDesk.Core.Interface;
using Moq;
using Xunit;

namespace miniHelpDesk.Tests.Services;

public class TicketClosedTests
{
    private readonly Mock<ITicketRepository> repository = new();
    private readonly Mock<IMapper> mapper = new();

    private static Ticket NewTicket() => new("Ticket", "Descrição", TicketCategoryEnum.Bug, TicketPriorityEnum.Low, 1, 1);

    private TicketService Service()
    {
        return new TicketService(repository.Object, Mock.Of<IHttpContextAccessor>(), mapper.Object,
            Mock.Of<IUserRepository>(), Mock.Of<ISectorRepository>());
    }

    [Fact]
    public async Task ClosedTicketCannotBeUpdatedTransferredOrAssigned()
    {
        var ticket = NewTicket();
        ticket.UpdateStatus(TicketStatusEnum.Closed);
        repository.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(ticket);
        var service = Service();

        var update = await Assert.ThrowsAsync<ApiException>(() => service.UpdateTicketProgressAsync(1,
            new UpdateTicketProgressRequest { Status = TicketStatusEnum.InProgress, Progress = 50, Comment = "Alteração" }));
        var transfer = await Assert.ThrowsAsync<ApiException>(() => service.TransferTicketAsync(1,
            new TransferTicketRequest { SectorId = 2, NewAssignedToId = 3 }));
        var assign = await Assert.ThrowsAsync<ApiException>(() => service.AssignAsync(1));

        Assert.All(new[] { update, transfer, assign }, error =>
        {
            Assert.Equal(409, error.StatusCode);
            Assert.Equal("ticket_closed", error.Code);
        });
        Assert.Equal(TicketStatusEnum.Closed, ticket.Status);
        Assert.Equal(0, ticket.Progress);
        repository.Verify(r => r.UpdateAsync(It.IsAny<Ticket>()), Times.Never);
        repository.Verify(r => r.SaveChangesAsync(), Times.Never);
        repository.Verify(r => r.AddHistoryAsync(It.IsAny<TicketHistory>()), Times.Never);
    }

    [Fact]
    public async Task ClosedTicketCanStillBeRead()
    {
        var ticket = NewTicket();
        ticket.UpdateStatus(TicketStatusEnum.Closed);
        var detail = new TicketDetailResponse { Id = 1 };
        repository.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(ticket);
        mapper.Setup(m => m.Map<TicketDetailResponse>(ticket)).Returns(detail);

        Assert.Same(detail, await Service().GetByIdAsync(1));
    }

    [Fact]
    public async Task OpenTicketCanBeClosedWithProgressAndHistory()
    {
        var ticket = NewTicket();
        ticket.AssignTo(1);
        repository.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(ticket);
        mapper.Setup(m => m.Map<TicketDetailResponse>(ticket)).Returns(new TicketDetailResponse());

        await Service().UpdateTicketProgressAsync(1, new UpdateTicketProgressRequest
        {
            Status = TicketStatusEnum.Closed, Progress = 100, Comment = "Concluído",
        });

        Assert.True(ticket.IsClosed);
        Assert.Equal(100, ticket.Progress);
        repository.Verify(r => r.UpdateAsync(ticket), Times.Once);
        repository.Verify(r => r.AddHistoryAsync(It.Is<TicketHistory>(history =>
            history.NewStatus == TicketStatusEnum.Closed && history.Comment == "Concluído")), Times.Once);
    }

    [Fact]
    public void ClosedTicketRejectsAllDomainChanges()
    {
        var ticket = NewTicket();
        ticket.AssignTo(1);
        ticket.UpdateStatus(TicketStatusEnum.Closed);

        Assert.False(ticket.UpdateStatus(TicketStatusEnum.Resolved));
        Assert.False(ticket.UpdateCategory(TicketCategoryEnum.Feature));
        Assert.False(ticket.UpdatePriority(TicketPriorityEnum.High));
        Assert.False(ticket.UpdateSector(2));
        Assert.False(ticket.AssignTo(2));
        Assert.False(ticket.UpdateProgress(50));
        Assert.False(ticket.UpdateProgress(TicketStatusEnum.InProgress, TicketCategoryEnum.Feature, TicketPriorityEnum.High, 2, 2, 50));
        Assert.Equal(TicketStatusEnum.Closed, ticket.Status);
        Assert.Equal(TicketCategoryEnum.Bug, ticket.Category);
        Assert.Equal(TicketPriorityEnum.Low, ticket.Priority);
        Assert.Equal(1, ticket.SectorId);
        Assert.Equal(1, ticket.AssignedToId);
        Assert.Equal(0, ticket.Progress);
    }
}
