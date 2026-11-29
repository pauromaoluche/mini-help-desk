import { Component } from '@angular/core';
import { Header } from '../../components/header/header';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [Header, RouterOutlet],
  selector: 'app-default-layout',
  templateUrl: './default-layout.html',
})
export class DefaultLayout {}
