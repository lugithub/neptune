import { useState } from 'react';
import { Button, Card } from '@neptune/ui';
import { Order } from '@neptune/domain';

export function App() {
  const [message, setMessage] = useState<string>('(not fetched yet)');

  const fetchGreeting = async () => {
    const res = await fetch('/api/greet/Neptune');
    const data = (await res.json()) as { message: string };
    setMessage(data.message);
  };

  const [order, setOrder] = useState<Order>();

  const createOrder = async () => {
    const input = {
      customerId: 'customer-456',
      amount: 99.5,
      currency: 'USD1',
    };

    const res = await fetch('/api/order', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    });
    if (res.status < 400) {
      const data = (await res.json()) as Order;
      setOrder(data);
    } else {
      console.error(await res.json());
    }
  };

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem' }}>
      <h1>neptune web</h1>
      <Card title="Greeting from @neptune/api">
        <p>{message}</p>

        <Button onClick={fetchGreeting}>Fetch greeting</Button>
        <Button onClick={createOrder}>create order</Button>
      </Card>
      <pre>{JSON.stringify(order, null, 2)}</pre>
    </main>
  );
}
