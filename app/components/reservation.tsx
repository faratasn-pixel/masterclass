export function ReservationLink({ id }: { id: string }) {
  return (
    <div className="reservation">
      <a id={id} className="reservation-link" href="/reservation">
        <span className="reservation-label">JE RÉSERVE MA PLACE !</span>
      </a>
    </div>
  );
}
