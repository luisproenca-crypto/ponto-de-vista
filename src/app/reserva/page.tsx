import { Units } from "../professor/Units";
import Expedition from "./Expedition";
export default function Reserva() {
  return (
    <>
      <Units reserve />
      <Expedition paleo={false} />
    </>
  );
}
