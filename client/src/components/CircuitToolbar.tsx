import { useSimulator } from '../store/simulatorStore';
import { btn, btnDanger, btnPrimary } from './ui';
 
/** The four circuit options: AUTO CONNECT, CLEAR CONNECTIONS, RESET CIRCUIT, MANUAL CONNECTION. */
export default function CircuitToolbar() {
  const s = useSimulator();
  return (
    <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Circuit options">
      <button
        className={`${btnPrimary} !bg-emerald-600 hover:!bg-emerald-700`}
        onClick={() => void s.autoConnect()}
        disabled={s.autoBusy}
        title="Automatically add every required wire for this project"
      >
        {s.autoBusy ? 'Connecting...' : 'AUTO CONNECT'}
      </button>
      <button className={btn} onClick={() => void s.clearConnections()} disabled={s.wires.length === 0}>
        CLEAR CONNECTIONS
      </button>
      <button
        className={btnDanger}
        onClick={() => {
          if (window.confirm('Remove all parts and wires from the workspace?')) void s.resetCircuit();
        }}
      >
        RESET CIRCUIT
      </button>
      <button
        className={btn}
        title="Click one pin, then another pin, to place a single wire"
        onClick={() =>
          useSimulator.setState({
            selectedPin: null,
            message: { kind: 'info', text: 'Manual mode: click one pin, then the pin to join it to. You can still edit after Auto Connect.' },
          })
        }
      >
        MANUAL CONNECTION
      </button>
    </div>
  );
}
