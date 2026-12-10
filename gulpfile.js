const gulp = require('gulp'),
  less = require('gulp-less'),
  minify = require("gulp-clean-css"),
  autoprefixer = require('gulp-autoprefixer'),
  jshint = require('gulp-jshint'),
  jsuglify = require('gulp-uglify'),
  plumber = require('gulp-plumber'),
  connect = require('gulp-connect'),
  rename = require('gulp-rename'),
  jade = require('gulp-jade'),
  changed = require('gulp-changed'),
  gulpIf = require('gulp-if'),
  del = require('del'),
  ghPages = require('gulp-gh-pages');


var paths = {
  input: {
    js: "src/js/**/*js",
    less: "src/less/**/*.less",
    jade: "src/jade/**/*.jade",
    img: "src/img/**/*",
    articles: "src/data/**"
  },
  output: {
    js: "build/js",
    css: "build/css",
    img: "build/img",
    articles: "build/data",
    root: "build"
  }
};

function isDeploy() {
  return (process.argv.indexOf('deploy') !== -1);
}

function serve(done) {
  connect.server({
    root: paths.output.root,
    livereload: true
  });
  done();
}

function styles() {
  return gulp.src(paths.input.less)
    .pipe(plumber())
    .pipe(less())
    .pipe(autoprefixer())
    .pipe(gulpIf(isDeploy(), minify()))
    .pipe(rename({
      extname: ".css"
    }))
    .pipe(gulp.dest(paths.output.css))
    .pipe(connect.reload());
}

function rootFiles() {
  return gulp.src(["CNAME", ".gitignore"])
    .pipe(gulp.dest(paths.output.root));
}

function templates() {
  return gulp.src(paths.input.jade)
    .pipe(plumber())
    .pipe(jade())
    .pipe(gulp.dest(paths.output.root))
    .pipe(connect.reload());
}

function scripts() {
  return gulp.src(paths.input.js)
    .pipe(plumber())
    .pipe(jshint())
    .pipe(gulpIf(isDeploy(), jsuglify()))
    .pipe(rename({
      extname: ".js"
    }))
    .pipe(gulp.dest(paths.output.js))
    .pipe(connect.reload());
}

function images() {
  return gulp.src(paths.input.img, {encoding: false})
    .pipe(changed(paths.output.img))
    .pipe(gulp.dest(paths.output.img));
}

function articles() {
  return gulp.src(paths.input.articles)
    .pipe(gulp.dest(paths.output.articles));
}

function watch() {
  gulp.watch(paths.input.less, styles);
  gulp.watch(paths.input.js, scripts);
  gulp.watch(paths.input.jade, templates);
  gulp.watch(paths.input.img, images);
  gulp.watch(paths.input.articles, articles);
}

function clean() {
  return del([paths.output.root]);
}

const build = gulp.parallel(rootFiles, templates, styles, scripts, images, articles);

function publish() {
  return gulp.src(paths.output.root + "/**/*")
    .pipe(ghPages());
}

exports.clean = clean;
exports.build = build;
exports.deploy = gulp.series(clean, build, publish);
exports.default = gulp.series(build, serve, watch);
