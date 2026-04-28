import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from '@shared/components/header/header';
import { Footer } from '@shared/components/footer/footer';
import { ErrorToast } from '@shared/components/error-toast/error-toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, ErrorToast],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
