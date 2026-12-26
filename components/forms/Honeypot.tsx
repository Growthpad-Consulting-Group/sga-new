// Hidden field that people never fill in. Bots do, and the API quietly drops those submissions.
// Keep autofill away from it so a real visitor's submission is not lost.
export default function Honeypot() {
  return (
    <div style={{ position: 'absolute', left: '-10000px' }} aria-hidden="true">
      <label>
        Leave this empty
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  )
}
