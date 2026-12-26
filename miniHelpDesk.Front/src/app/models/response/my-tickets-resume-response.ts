import { MyTicketResumeItemResponse } from './my-ticket-resume-item-response';

export interface MyTicketsResumeResponse {
  total: number;
  initialBacklog: MyTicketResumeItemResponse;
  backlog: MyTicketResumeItemResponse;
  paused: MyTicketResumeItemResponse;
  inProgress: MyTicketResumeItemResponse;
  resolved: MyTicketResumeItemResponse;
  closed: MyTicketResumeItemResponse;
}
