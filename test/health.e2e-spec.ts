import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module.js';

/* O describe é usado para agrupar testes relacionados em um bloco de teste. Ele ajuda a organizar os testes e fornece uma descrição do que está sendo testado. 

- Ele recebe dois argumentos: uma string que descreve o grupo de testes e uma função que contém os testes reais. 

O primeiro argumento é uma descrição do que está sendo testado, enquanto o segundo argumento é uma função que contém os testes reais.
*/
describe('GET /health (e2e)', () => {
  //A variável app guarda a instância da aplicação NestJS que será criada antes de todos os testes e fechada após todos os testes. Isso permite que os testes façam requisições HTTP para a aplicação.
  let app: NestFastifyApplication;

  /* O beforeAll é um hook do Jest que é executado antes de todos os testes no bloco describe. Ele é usado para configurar o ambiente de teste, como criar a instância da aplicação NestJS.
    A função dentro dele é async, por que subir aplicação leva tempo, é o VTest espera a promise ser resolvida antes de continuar com os testes.
  */
  beforeAll(async () => {
    //O Test.createTestingModule recebe o mesmo objeto que o @Module da aplicação principal, nesse caso o AppModule. Ele cria um módulo de teste que é usado para criar a instância da aplicação NestJS.
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],

      /* O compile monta esse módulo com as dependências dele, como o nestFactory.create faz no
    main.ts*/
    }).compile();

    //Do módulo compilado, sai a aplicação NestJS, que é guardada na variável app. O método createNestApplication recebe o adaptador do Fastify, que é usado para criar a aplicação com o Fastify como servidor HTTP.

    //O createNestApplication recebe o fastifyAdapter, como no main.ts, para que a aplicação seja criada com o Fastify como servidor HTTP. Sem esse argumento, a aplicação seria criada com o Express como servidor HTTP, que é o padrão do NestJS.
    app = moduleRef.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter(),
    );

    //O app.init inicializa a aplicação, sem abrir porta de rede
    await app.init();

    //O app.getHttpAdapter() devolve o adaptador HTTP usado na aplicação, que é o FastifyAdapter. O getInstance() devolve a instância do Fastify, que é usada para chamar o método ready(). o ready termina quando todos os plugins do Fastify foram carregados, o que garante que a aplicação está pronta para receber requisições HTTP.
    await app.getHttpAdapter().getInstance().ready();
  });

  //O afterAll é um hook do Jest que é executado após todos os testes no bloco describe. Ele é usado para limpar o ambiente de teste, como fechar a instância da aplicação NestJS. Isso garante que a aplicação seja encerrada corretamente e libere os recursos utilizados durante os testes.
  afterAll(async () => {
    //Nele o app.close() fecha a aplicação NestJS, liberando os recursos utilizados durante os testes. Isso é importante para evitar vazamentos de memória e garantir que a aplicação seja encerrada corretamente após os testes, para não deixar recursos abertos.
    await app.close();
  });

  /* IT = O teste verifica se a rota de saúde retorna o status 200 e o objeto correto
    A função dele e async, por que a requisição HTTP leva tempo, é o VTest espera a promise ser resolvida antes de dar o teste como encerrado.
  */
  it('should return 200 with status ok', async () => {
    //O app.inject() simula a requisição get para a rota /health, sem precisar abrir uma porta de rede. Ele recebe um objeto com o método HTTP e a URL da rota. O método retorna uma promise que resolve com a resposta da requisição, que é guardada na variável response.
    const response = await app.inject({ method: 'GET', url: '/health' });

    /*O expect é usado para fazer asserções sobre o resultado da requisição. Ele verifica se o statusCode da resposta é 200 e se o corpo da resposta é um objeto com a propriedade status igual a 'ok'. Se alguma dessas asserções falhar, o teste será considerado como falho. 
    
    A respota que ele devolve tem o statusCode é o método JSON que lê o corpo como um objeto
    */
    expect(response.statusCode).toBe(200);

    //O toMatchObject é usado para verificar se o objeto retornado pela resposta contém as propriedades esperadas. Ele compara apenas as propriedades especificadas no objeto esperado, ignorando outras propriedades que possam estar presentes no objeto retornado. Isso é útil quando queremos verificar apenas algumas propriedades do objeto, sem nos preocupar com outras propriedades que possam estar presentes.
    expect(response.json()).toMatchObject({ status: 'ok' });
  });
});
