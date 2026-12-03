import { Component } from '@angular/core';
import { Container } from '../container/container';
import { RouterLink } from '@angular/router';

@Component({
  imports: [Container, RouterLink],
  selector: 'app-header',
  templateUrl: './header.html',
})
export class Header {}
