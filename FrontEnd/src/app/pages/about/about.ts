import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about', standalone: true,
  imports: [RouterLink],
  templateUrl: './about.html', styleUrl: './about.css'
})
export class About {
  readonly audience = ['Lanchonetes', 'Food trucks', 'Padarias', 'Pequenos mercados'];

  readonly steps = [
    { title: 'Coleta', text: 'Um programa lê os preços publicados nos sites dos atacadistas selecionados, respeitando as regras de acesso de cada site (robots.txt) e com intervalo entre os acessos.' },
    { title: 'Padronização', text: 'Nome, marca e embalagem são organizados, e o preço é convertido para uma unidade comum (por kg ou por litro), para que embalagens diferentes possam ser comparadas.' },
    { title: 'Armazenamento', text: 'Cada oferta fica guardada no banco de dados com o fornecedor e a data da coleta. Quando o preço muda, o valor anterior é mantido como histórico.' },
    { title: 'Comparação', text: 'Você pesquisa o produto, vê os preços dos fornecedores lado a lado, do menor para o maior, e segue para o site de quem tiver a melhor oferta.' }
  ];

  readonly features = [
    { title: 'Pesquisar', text: 'Busque por nome, marca ou categoria.', link: '/pesquisa' },
    { title: 'Navegar por categorias', text: 'Massas, laticínios, bebidas, carnes e outras.', link: '/categorias' },
    { title: 'Comparar fornecedores', text: 'O mesmo produto e embalagem, lado a lado.', link: '/comparacao' },
    { title: 'Salvar favoritos', text: 'Crie uma conta e guarde os produtos que você compra sempre.', link: '/favoritos' }
  ];

  readonly limits = [
    'Os preços exibidos são os da última coleta, com a data indicada em cada oferta, e podem ter mudado no site do fornecedor.',
    'Confirme sempre o preço e as condições diretamente com o fornecedor antes de comprar.',
    'A plataforma não vende produtos, não faz pedidos e não mostra o estoque das lojas.',
    'Só aparecem os fornecedores e produtos cujos sites publicam preços de forma acessível à coleta automática.'
  ];

  readonly stack = ['Python, Requests e Beautiful Soup (coleta)', 'MySQL (banco de dados)', 'ASP.NET Core em C# (API)', 'Angular (interface web)'];
}
