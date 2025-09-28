import { useEffect } from 'preact/hooks';
import { initRandom, mode, events } from './model';
import Settings from './views/settings';
import Toolbar from './views/toolbar';
import Grid from './views/grid';
import StatusBar from './views/statusbar';
import EditPanel from './views/edit';
import Slideshow from './views/slideshow';

export function App() {
  useEffect(() => { initRandom(4); }, []);

  return (
    <div class="flex flex-col flex-1">
      <Settings/>

      <div class="flex flex-col flex-1 p-2">
        {mode.value === 'overview' ? (
          <>
            <Toolbar/>
            <Grid/>
          </>
        ) : (
          <Slideshow/>
        )}
      </div>

      <StatusBar/>

      <EditPanel/>
    </div>
  );
}
