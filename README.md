The repository contains two datastories MIDAS and VIDAS.

MIDAS is a few html web pages. To preview them locally: `npm install` then `npx http-server midas`.

VIDAS is a FLASK project. To run it in debbugging mode execute the following code : ```FLASK_APP=vidas/run.py FLASK_DEBUG=true flask run```

## Continuous integration and deployment

Each data story has its own GitHub Actions workflow. It runs on a GitHub-hosted runner when a commit touches its folder, or by hand from the Actions tab (for example to rebuild on an updated base image):

| Data story | Folder | Workflow | Image | Site |
|---|---|---|---|---|
| Marronnier de la Treille | `midas/` (static pages, nginx) | `.github/workflows/midas.yml` | `ghcr.io/heg-midas/datastories-midas` | https://midas.gexplore.ch |
| Effet du réchauffement climatique dans les eaux du Grand Genève | `vidas/` (Flask) | `.github/workflows/vidas.yml` | `ghcr.io/heg-midas/datastories-vidas` | https://vidas.gexplore.ch |

The third data story (pollen) lives in [HEG-MIDAS/PollenDataStories](https://github.com/HEG-MIDAS/PollenDataStories) with its own workflow.

Tags: `latest` and `main` follow the `main` branch, `sha-<commit>` pins one build. Pull requests only build the image, nothing is published.

Deployment is manual: the `datastories` stack on the production server runs these images. After a new build, update the stack so that it pulls the new image (`docker stack deploy --with-registry-auth --resolve-image always ...`).
