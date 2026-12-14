// Car and passenger tickets are for the full round trip.
export function ferryCosts({ people, car, riders, island, foot, parking, transfers, tolls }, takeCar) {
  const aboard = car + riders + island;
  const ashore = people * foot + parking + transfers;
  return { aboard, ashore, road: tolls + (takeCar ? aboard : ashore) };
}

export function reconciliation({ security, deductions, returned }) {
  return security - deductions - returned;
}
