/** Extra dependencies the user can add. Ids are the ones used by start.spring.io. */
export interface DependencyOption {
  id: string;
  name: string;
  group: string;
  /** Service to add to Docker Compose, when the dependency needs one. */
  container?: string;
  pt: string;
  en: string;
}

export const DEPENDENCIES: DependencyOption[] = [
  { id: 'devtools', name: 'Spring Boot DevTools', group: 'Dev', pt: 'Restart automático apenas em desenvolvimento; não deve entrar na imagem de produção.', en: 'Automatic restart in development only; must not ship in the production image.' },
  { id: 'configuration-processor', name: 'Configuration Processor', group: 'Dev', pt: 'Agrupe configurações próprias em classes `@ConfigurationProperties` validadas, sem `@Value` espalhado.', en: 'Group custom settings in validated `@ConfigurationProperties` classes instead of scattered `@Value`.' },
  { id: 'docker-compose', name: 'Docker Compose Support', group: 'Dev', pt: 'Suba os serviços do `compose.yaml` automaticamente ao rodar a aplicação localmente.', en: 'Start the `compose.yaml` services automatically when running the app locally.' },
  { id: 'modulith', name: 'Spring Modulith', group: 'Dev', pt: 'Organize o domínio em módulos, comunique-os por eventos e valide os limites com `ApplicationModules.of(...).verify()` em teste.', en: 'Organize the domain into modules, connect them through events, and check boundaries with `ApplicationModules.of(...).verify()` in a test.' },

  { id: 'websocket', name: 'WebSocket', group: 'Web', pt: 'Use STOMP para notificações em tempo real, com autenticação no handshake e tópicos por usuário quando houver dados privados.', en: 'Use STOMP for real-time notifications, authenticating the handshake and using per-user destinations for private data.' },
  { id: 'graphql', name: 'Spring for GraphQL', group: 'Web', pt: 'Defina o schema em `src/main/resources/graphql/`, use `@BatchMapping` contra N+1 e limite profundidade e complexidade das queries.', en: 'Define the schema in `src/main/resources/graphql/`, use `@BatchMapping` against N+1, and limit query depth and complexity.' },
  { id: 'hateoas', name: 'Spring HATEOAS', group: 'Web', pt: 'Exponha links de navegação com `RepresentationModelAssembler` nos recursos principais.', en: 'Expose navigation links through `RepresentationModelAssembler` on the main resources.' },
  { id: 'thymeleaf', name: 'Thymeleaf', group: 'Web', pt: 'Use para templates renderizados no servidor, como e-mails e páginas internas.', en: 'Use for server-rendered templates such as emails and internal pages.' },

  { id: 'oauth2-client', name: 'OAuth2 Client', group: 'Security', pt: 'Configure login social/OIDC com segredos apenas em variáveis de ambiente.', en: 'Configure social/OIDC login with secrets kept in environment variables only.' },

  { id: 'kafka', name: 'Apache Kafka', group: 'Messaging', container: 'Kafka (KRaft)', pt: 'Modele eventos versionados, consumidores idempotentes, retry com dead-letter topic e publicação via Transactional Outbox.', en: 'Model versioned events, idempotent consumers, retries with a dead-letter topic, and publishing through a Transactional Outbox.' },
  { id: 'rabbitmq', name: 'RabbitMQ', group: 'Messaging', container: 'RabbitMQ', pt: 'Declare exchanges, filas e bindings em código, com consumidores idempotentes, retry e dead-letter queue.', en: 'Declare exchanges, queues, and bindings in code, with idempotent consumers, retries, and a dead-letter queue.' },

  { id: 'mail', name: 'Java Mail Sender', group: 'I/O', container: 'Mailpit', pt: 'Envie e-mails de forma assíncrona, depois do commit da transação, com SMTP configurado por variáveis de ambiente.', en: 'Send emails asynchronously, after the transaction commits, with SMTP configured through environment variables.' },
  { id: 'batch', name: 'Spring Batch', group: 'I/O', pt: 'Implemente jobs em chunks, reiniciáveis, com políticas explícitas de skip e retry.', en: 'Implement restartable, chunk-based jobs with explicit skip and retry policies.' },
  { id: 'quartz', name: 'Quartz Scheduler', group: 'I/O', pt: 'Use job store persistente para agendamentos, evitando execução duplicada com várias instâncias.', en: 'Use a persistent job store for schedules, preventing duplicate runs across instances.' },
  { id: 'data-elasticsearch', name: 'Elasticsearch', group: 'I/O', container: 'Elasticsearch', pt: 'Use apenas como índice de busca, sincronizado a partir do banco principal, com estratégia de reindexação.', en: 'Use only as a search index synchronized from the main database, with a reindexing strategy.' },

  { id: 'cloud-gateway', name: 'Gateway', group: 'Cloud', pt: 'Configure rotas, rate limiting e propagação de headers no gateway, sem regra de negócio.', en: 'Configure routes, rate limiting, and header propagation in the gateway, with no business logic.' },
  { id: 'cloud-feign', name: 'OpenFeign', group: 'Cloud', pt: 'Declare clientes HTTP tipados com timeouts explícitos e tradução de erros para exceções de domínio.', en: 'Declare typed HTTP clients with explicit timeouts and errors mapped to domain exceptions.' },
  { id: 'cloud-resilience4j', name: 'Resilience4j', group: 'Cloud', pt: 'Aplique circuit breaker, timeout e retry nas integrações externas, com fallback definido.', en: 'Apply circuit breaker, timeout, and retry to external integrations, with a defined fallback.' },
  { id: 'cloud-config-client', name: 'Config Client', group: 'Cloud', pt: 'Leia configuração do Config Server via `spring.config.import`, com fallback para execução local.', en: 'Read settings from the Config Server through `spring.config.import`, with a fallback for local runs.' },
  { id: 'cloud-eureka', name: 'Eureka Client', group: 'Cloud', pt: 'Registre o serviço no Eureka e permita desativar o registro no ambiente local e em testes.', en: 'Register the service with Eureka and allow disabling registration locally and in tests.' },

  { id: 'spring-ai-anthropic', name: 'Spring AI: Anthropic Claude', group: 'AI', pt: 'Acesse o modelo via `ChatClient` atrás de uma interface própria, com chave em variável de ambiente, timeout e limite de uso.', en: 'Access the model through `ChatClient` behind your own interface, with the key in an environment variable, timeouts, and usage limits.' },
  { id: 'spring-ai-openai', name: 'Spring AI: OpenAI', group: 'AI', pt: 'Acesse o modelo via `ChatClient` atrás de uma interface própria, com chave em variável de ambiente, timeout e limite de uso.', en: 'Access the model through `ChatClient` behind your own interface, with the key in an environment variable, timeouts, and usage limits.' },
  { id: 'spring-ai-ollama', name: 'Spring AI: Ollama', group: 'AI', container: 'Ollama', pt: 'Use `ChatClient` com modelo local e URL configuráveis por variável de ambiente.', en: 'Use `ChatClient` with the local model and URL configurable through environment variables.' },
  { id: 'spring-ai-vectordb-pgvector', name: 'Spring AI: PGvector', group: 'AI', pt: 'Habilite a extensão `vector` por migration e use `VectorStore` para busca semântica (RAG).', en: 'Enable the `vector` extension through a migration and use `VectorStore` for semantic search (RAG).' },
];

export const DEPENDENCY_IDS = DEPENDENCIES.map((d) => d.id);
