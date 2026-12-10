import * as amqp from 'amqplib';

export interface RetryStage {
  key: string;
  ttlMs: number;
  queueName: string;
}

export async function setupNotificationTopology(rabbitmqUrl: string): Promise<void> {
  const conn = await amqp.connect(rabbitmqUrl);
  conn.on('error', (err) => {
    console.error('[RabbitMQ] Connection error during topology setup:', err.message);
  });

  const channel = await conn.createChannel();
  channel.on('error', (err) => {
    console.error('[RabbitMQ] Channel error during topology setup:', err.message);
  });

  try {
    const MAIN_EXCHANGE = 'main_events_exchange';
    const DLX = 'notification-dlx';
    const MAIN_QUEUE = 'notification_queue';
    const FAILED_DLQ = 'notification_failed_dlq';

    const RETRY_STAGES: RetryStage[] = [
      { key: 'retry.10s', ttlMs: 10_000, queueName: 'notification_retry_10s' },
      { key: 'retry.1m', ttlMs: 60_000, queueName: 'notification_retry_1m' },
      { key: 'retry.5m', ttlMs: 300_000, queueName: 'notification_retry_5m' },
    ];

    await channel.assertExchange(MAIN_EXCHANGE, 'fanout', { durable: true });
    await channel.assertExchange(DLX, 'direct', { durable: true });

    await channel.assertQueue(FAILED_DLQ, { durable: true });
    await channel.bindQueue(FAILED_DLQ, DLX, 'failed');

    for (const stage of RETRY_STAGES) {
      await channel.assertQueue(stage.queueName, {
        durable: true,
        arguments: {
          'x-message-ttl': stage.ttlMs,
          'x-dead-letter-exchange': DLX,
          'x-dead-letter-routing-key': 'process',
        },
      });
      await channel.bindQueue(stage.queueName, DLX, stage.key);
    }

    await channel.assertQueue(MAIN_QUEUE, {
      durable: true,
      arguments: {
        'x-dead-letter-exchange': DLX,
        'x-dead-letter-routing-key': 'retry.10s',
      },
    });

    await channel.bindQueue(MAIN_QUEUE, MAIN_EXCHANGE, '');
    await channel.bindQueue(MAIN_QUEUE, DLX, 'process');
  } finally {
    await channel.close().catch(() => {});
    await conn.close().catch(() => {});
  }
}
