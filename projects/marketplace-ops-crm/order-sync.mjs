export function runOrderSyncDemo() {
  const incomingOrders = [
    { marketplace: "Ozon", orderId: "1042", status: "packing" },
    { marketplace: "Wildberries", orderId: "1042", status: "new" },
    { marketplace: "Ozon", orderId: "1043", status: "shipped" },
  ];
  const orders = new Map();

  function synchronize(batch) {
    const counts = { created: 0, updated: 0, unchanged: 0 };

    for (const order of batch) {
      const key = JSON.stringify([order.marketplace, order.orderId]);
      const previous = orders.get(key);

      if (!previous) {
        orders.set(key, { ...order });
        counts.created++;
      } else if (previous.status !== order.status) {
        orders.set(key, { ...order });
        counts.updated++;
      } else {
        counts.unchanged++;
      }
    }

    return counts;
  }

  const first = synchronize(incomingOrders);
  const repeat = synchronize(incomingOrders);

  return { first, repeat, orders: [...orders.values()] };
}

export function createOrderSyncWorkflow() {
  const triggerName = "Manual Trigger";
  const syncName = "Synchronize demo orders";

  return {
    name: "Marketplace order sync demo",
    active: false,
    nodes: [
      {
        name: triggerName,
        id: "fd6a733d-d3e3-4b3e-aa6c-c254fba37568",
        type: "n8n-nodes-base.manualTrigger",
        typeVersion: 1,
        position: [0, 0],
        parameters: {},
      },
      {
        name: syncName,
        id: "2e37aa66-3b1e-4e29-a05f-058aac903c2e",
        type: "n8n-nodes-base.code",
        typeVersion: 2,
        position: [260, 0],
        parameters: {
          mode: "runOnceForAllItems",
          language: "javaScript",
          jsCode: `${runOrderSyncDemo.toString()}\n\nreturn [{ json: runOrderSyncDemo() }];`,
        },
      },
    ],
    connections: {
      [triggerName]: { main: [[{ node: syncName, type: "main", index: 0 }]] },
    },
    settings: { executionOrder: "v1" },
  };
}
