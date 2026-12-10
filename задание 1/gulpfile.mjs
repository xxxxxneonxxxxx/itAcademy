import { rm } from 'node:fs/promises';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import gulp from 'gulp';
import browserSync from 'browser-sync';
import includer from 'gulp-file-include';
import less from 'gulp-less';

const { src, dest, series, parallel, watch } = gulp;
const server = browserSync.create();

const paths = {
  html: ['src/*.html'],
  templates: ['src/**/*.html', 'src/data/**/*.json'],
  styles: 'src/styles/styles.less',
  allStyles: 'src/styles/**/*.less',
  assets: 'src/assets/**/*',
  output: 'dist',
};

export function clean() {
  return rm(paths.output, { recursive: true, force: true });
}

export function html() {
  return pipeline(
    src(paths.html),
    includer({ prefix: '@@', basepath: '@file', indent: true }),
    new Transform({
      objectMode: true,
      transform(file, encoding, done) {
        const unresolved = file.contents.toString().match(/@@[a-zA-Z_]\w*/);
        if (unresolved) {
          done(new Error(`${file.relative}: unresolved template ${unresolved[0]}`));
          return;
        }
        done(null, file);
      },
    }),
    dest(paths.output),
  );
}

export function styles() {
  return pipeline(
    src(paths.styles, { sourcemaps: true }),
    less(),
    dest(`${paths.output}/styles`, { sourcemaps: '.' }),
  );
}

export function assets() {
  return pipeline(
    src(paths.assets, { base: 'src/assets', encoding: false }),
    dest(`${paths.output}/assets`),
  );
}

export const build = series(clean, parallel(html, styles, assets));

function serve(done) {
  server.init({
    server: { baseDir: paths.output },
    host: '127.0.0.1',
    listen: '127.0.0.1',
    port: 3000,
    open: false,
    notify: false,
    ui: false,
    online: false,
    ghostMode: false,
  }, done);
}

function reload(done) {
  server.reload();
  done();
}

function watchFiles() {
  const watcher = watch([
    ...paths.templates,
    paths.allStyles,
    paths.assets,
  ], series(build, reload));

  watcher.on('error', (error) => {
    console.error(error);
  });

  return watcher;
}

export default series(build, serve, watchFiles);
