import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CircuitWorkspace from '../CircuitWorkspace';
import ProgressTracker from '../../ProgressTracker/ProgressTracker';
import { circuitConfigurations } from '../../../data/circuitData';

afterEach(cleanup);

const cfgOf = (slug) => circuitConfigurations[slug];
const mount = (slug = 'obstacle-avoiding-robot') => {
  const config = cfgOf(slug);
  return render(
    <MemoryRouter>
      <CircuitWorkspace projectSlug={slug} circuitConfig={config} savedState={null} onSaveProgress={() => {}} />
    </MemoryRouter>
  );
};

const pin = (c, comp, id) => c.querySelector(`[data-pin="${comp}:${id}"]`);
const wire = (c, a, b) => {
  fireEvent.click(pin(c, a.componentId, a.pinId));
  fireEvent.click(pin(c, b.componentId, b.pinId));
};
const req = (slug, startsWith) => cfgOf(slug).requiredConnections.find((r) => r.description.startsWith(startsWith));
const progress = () => screen.getByTestId('progress').textContent;
const feedback = () => screen.getByTestId('feedback').textContent;
const task = () => screen.getByTestId('current-task').textContent;
const hintBtn = () => screen.getByRole('button', { name: /^Hint/ });

describe('workspace layout', () => {
  it('shows the circuit board on the left and the simulation on the right', () => {
    mount();
    expect(screen.getByLabelText('Circuit board')).toBeTruthy();
    expect(screen.getByLabelText('Simulation')).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Start/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Stop/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Reset$/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Hint/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Check Connection/ })).toBeTruthy();
  });

  it('places every part individually with readable names and no overlap-causing duplicates', () => {
    const { container } = mount();
    expect(screen.getAllByText('DC Gear Motor 1').length).toBeGreaterThan(0);
    const cfg = cfgOf('obstacle-avoiding-robot');
    cfg.initialComponents.forEach((c) => {
      expect(container.querySelectorAll(`[data-pin^="${c.id}:"]`).length).toBeGreaterThan(0);
    });
  });

  it('does not give the answer away or auto-connect anything', () => {
    mount();
    expect(screen.queryByText(/auto-?wire/i)).toBeNull();
    expect(screen.queryByText(/auto-?fix/i)).toBeNull();
    expect(screen.queryByRole('button', { name: /reference/i })).toBeNull();
    expect(progress()).toBe('Progress: 0/22');
  });
});

describe('manual connections', () => {
  it('a correct wire is confirmed in green and progress moves on', () => {
    const { container } = mount();
    const r = req('obstacle-avoiding-robot', 'Servo VCC');
    wire(container, r.from, r.to);
    expect(progress()).toBe('Progress: 1/22');
    expect(feedback()).toMatch(/Correct!/);
    expect(feedback()).toMatch(/Next task/);
  });

  it('a wrong wire gets a clear error that does not reveal the answer, and can be removed', () => {
    const { container } = mount();
    const trig = req('obstacle-avoiding-robot', 'Ultrasonic TRIG');
    wire(container, trig.from, { componentId: 'comp-1', pinId: 'D2' });
    expect(progress()).toBe('Progress: 0/22');
    expect(feedback()).toMatch(/should not connect/);
    expect(feedback()).not.toMatch(/D12/);
    fireEvent.click(screen.getByRole('button', { name: /remove this wire/i }));
    expect(container.querySelectorAll('g.group').length).toBe(0);
    wire(container, trig.from, trig.to);
    expect(progress()).toBe('Progress: 1/22');
  });

  it('refuses a duplicate connection', () => {
    const { container } = mount();
    const r = req('obstacle-avoiding-robot', 'Servo VCC');
    wire(container, r.from, r.to);
    wire(container, r.from, r.to);
    expect(feedback()).toMatch(/already connected/);
    expect(progress()).toBe('Progress: 1/22');
  });

  it('power wired to ground is reported as a short circuit', () => {
    const { container } = mount();
    wire(container, { componentId: 'comp-1', pinId: '5V' }, { componentId: 'comp-1', pinId: 'GND' });
    expect(feedback()).toMatch(/Short circuit/);
  });

  it('Check Connection tells the student what is still missing without revealing the destination', () => {
    mount();
    fireEvent.click(screen.getByRole('button', { name: /Check Connection/ }));
    expect(feedback()).toMatch(/Not connected yet/);
    expect(feedback()).toMatch(/0 of 22/);
  });
});

describe('hints', () => {
  it('guides the current connection only, in three steps', () => {
    const { container } = mount();
    const before = task();
    expect(before).toMatch(/^Connect the .* pin\.$/);

    fireEvent.click(hintBtn());
    expect(screen.getByText(/Hint 1 of 3/)).toBeTruthy();
    expect(container.textContent).not.toMatch(/START:/);

    fireEvent.click(hintBtn());
    expect(screen.getByText(/Hint 2 of 3/)).toBeTruthy();
    expect(container.textContent).toMatch(/START:/);
    expect(container.textContent).not.toMatch(/END:/);

    fireEvent.click(hintBtn());
    expect(screen.getByText(/Hint 3 of 3/)).toBeTruthy();
    expect(container.textContent).toMatch(/START:/);
    expect(container.textContent).toMatch(/END:/);
    // only the current connection is glowing: exactly two pin labels
    expect((container.textContent.match(/START:|END:/g) || []).length).toBe(2);
  });

  it('moves on to the next task after the student makes the connection', () => {
    const { container } = mount();
    const first = task();
    fireEvent.click(hintBtn());
    fireEvent.click(hintBtn());
    fireEvent.click(hintBtn());
    // the third hint names the connection: do exactly what it says
    const cfg = cfgOf('obstacle-avoiding-robot');
    const hintText = screen.getByText(/Hint 3 of 3/).parentElement.textContent;
    const match = cfg.requiredConnections.find((r) => hintText.includes(` ${r.from.pinId} to `) && hintText.includes(` ${r.to.pinId}.`));
    wire(container, match.from, match.to);
    expect(progress()).toBe('Progress: 1/22');
    expect(task()).not.toBe(first);
    expect(screen.queryByText(/Hint 3 of 3/)).toBeNull();
    expect(container.textContent).not.toMatch(/START:/);
  });
});

describe('simulation panel', () => {
  it('stays locked until every connection is made, then runs, stops and resets', () => {
    const { container } = mount();
    const start = () => screen.getByRole('button', { name: /^Start/ });
    expect(start().disabled).toBe(true);
    expect(screen.getByTestId('sim-status').textContent).toMatch(/Locked/);

    cfgOf('obstacle-avoiding-robot').requiredConnections.forEach((r) => wire(container, r.from, r.to));
    expect(progress()).toBe('Progress: 22/22');
    expect(start().disabled).toBe(false);
    expect(screen.getByTestId('sim-status').textContent).toBe('Ready');

    fireEvent.click(start());
    expect(screen.getByTestId('sim-status').textContent).toBe('Running');
    fireEvent.click(screen.getByRole('button', { name: /^Stop/ }));
    expect(screen.getByTestId('sim-status').textContent).toBe('Stopped');
    fireEvent.click(screen.getByRole('button', { name: /^Reset$/ }));
    expect(screen.getByTestId('sim-status').textContent).toBe('Ready');
  });

  it('the reference diagram only appears once the circuit is complete', () => {
    const { container } = mount();
    expect(screen.queryByRole('button', { name: /reference/i })).toBeNull();
    cfgOf('obstacle-avoiding-robot').requiredConnections.forEach((r) => wire(container, r.from, r.to));
    expect(screen.getByRole('button', { name: /reference/i })).toBeTruthy();
  });

  it('is honest for projects without a behaviour model', () => {
    mount('human-following-robot');
    expect(screen.getByText(/not available for this project yet/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Start/ }).disabled).toBe(true);
    expect(screen.getByTestId('sim-status').textContent).toMatch(/Electrical status only/);
  });

  it('offers the battery switch and phone remote on the Bluetooth car', () => {
    mount('bluetooth-connected-vacuum-cleaner-car');
    expect(screen.getByRole('button', { name: /Battery switch: ON/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Forward' })).toBeTruthy();
  });

  it('lists every part with a live status', () => {
    mount();
    const status = screen.getByText(/Part status/);
    expect(status.textContent).toMatch(/\(8\)/);
  });
});

describe('removed tabs', () => {
  it('the project stepper no longer has Simulation or Build Steps', () => {
    render(
      <MemoryRouter initialEntries={['/project/obstacle-avoiding-robot/circuit-builder']}>
        <ProgressTracker currentStage="circuit-builder" completedStages={[]} />
      </MemoryRouter>
    );
    expect(screen.queryByText('Simulation')).toBeNull();
    expect(screen.queryByText('Build Steps')).toBeNull();
    expect(screen.getByText('Circuit & Simulation')).toBeTruthy();
  });
});

describe('every project', () => {
  it('can be built from scratch wire by wire to 100%', () => {
    for (const config of new Set(Object.values(circuitConfigurations))) {
      const { container, unmount } = render(
        <MemoryRouter>
          <CircuitWorkspace projectSlug="x" circuitConfig={config} savedState={null} onSaveProgress={() => {}} />
        </MemoryRouter>
      );
      config.requiredConnections.forEach((r) => wire(container, r.from, r.to));
      const n = config.requiredConnections.length;
      expect(progress(), config.title).toBe(`Progress: ${n}/${n}`);
      unmount();
    }
  });
});
