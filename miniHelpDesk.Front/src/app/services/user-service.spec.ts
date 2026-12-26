import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from '../config/api.config';
import { UserService } from './user-service';

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(UserService);
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('loads the logged in user from the me endpoint', () => {
    const user = { id: 1, name: 'Maria Silva', email: 'maria@example.com', role: 'User', sectors: [] };
    service.getMe().subscribe((result) => expect(result).toEqual(user));

    const request = TestBed.inject(HttpTestingController).expectOne(`${API_BASE_URL}/users/me`);
    expect(request.request.method).toBe('GET');
    request.flush(user);
  });
});
