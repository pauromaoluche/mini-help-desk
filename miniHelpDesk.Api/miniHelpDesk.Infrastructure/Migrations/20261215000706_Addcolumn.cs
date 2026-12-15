using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace miniHelpDesk.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class Addcolumn : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_TicketHistories_NewAssignedToId",
                table: "TicketHistories",
                column: "NewAssignedToId");

            migrationBuilder.CreateIndex(
                name: "IX_TicketHistories_OldAssignedToId",
                table: "TicketHistories",
                column: "OldAssignedToId");

            migrationBuilder.AddForeignKey(
                name: "FK_TicketHistories_Users_NewAssignedToId",
                table: "TicketHistories",
                column: "NewAssignedToId",
                principalTable: "Users",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_TicketHistories_Users_OldAssignedToId",
                table: "TicketHistories",
                column: "OldAssignedToId",
                principalTable: "Users",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TicketHistories_Users_NewAssignedToId",
                table: "TicketHistories");

            migrationBuilder.DropForeignKey(
                name: "FK_TicketHistories_Users_OldAssignedToId",
                table: "TicketHistories");

            migrationBuilder.DropIndex(
                name: "IX_TicketHistories_NewAssignedToId",
                table: "TicketHistories");

            migrationBuilder.DropIndex(
                name: "IX_TicketHistories_OldAssignedToId",
                table: "TicketHistories");
        }
    }
}
