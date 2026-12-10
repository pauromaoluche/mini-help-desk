import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TransferTicket } from './transfer-ticket';

describe('TransferTicket', () => {
  let component: TransferTicket;
  let fixture: ComponentFixture<TransferTicket>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransferTicket],
    }).compileComponents();

    fixture = TestBed.createComponent(TransferTicket);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
