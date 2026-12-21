# Appropedia Content Explorer

This is a vue.js front end application that serves as a collection of explorable topics from the
[Appropedia Wiki](https://www.appropedia.org). It's designed to have no backend component of its own
beyond the MediaWiki API, requiring just a simple web server for deployment.

## Building and deployment

This application requires node.js with npm in order to be built before being deployed. Install
node.js with npm using the package manager from your OS (or any other means) and then install the
NPM packages required for this application from the repository directory:

```bash
npm install
```

The VIEWS environment variable can be used to indicate which views are to be included in the build
(all views will be included by default if not specified). For example, in order to build with only
the Humanitarian Making Database view:

```bash
VIEWS=humanitarian-making-database npm run build -- --outDir www
```

The `www` directory will then contain all files to be served directly from the web server of your
choice. Note that additional views can be specified but have to be separated by commas. Also, a list
of available view IDs can be found in the `app.config.js` file.
