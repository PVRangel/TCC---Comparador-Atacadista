import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({selector:'app-intro',standalone:true,imports:[RouterLink],templateUrl:'./intro.html',styleUrl:'./intro.css'})
export class Intro { readonly categories=['Massas','Laticínios','Bebidas','Carnes','Limpeza','Higiene']; }
