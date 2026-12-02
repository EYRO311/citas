// Acceso privado al editor del Calendario de Adviento: una contraseña fija,
// distinta del PIN del panel general, para que sea solo de Emi.
const ADVENT_PASSWORD = '1103$';

export function checkAdventPassword(input: string): boolean {
  return input === ADVENT_PASSWORD;
}
