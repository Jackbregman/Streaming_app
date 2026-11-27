# Streaming Service Launcher

A macOS launcher with a grid of large colorful service logos and artwork, without visible service-name captions.

## Use

Double-click `Streaming Service Launcher.app` and click a logo. Each logo opens its service in your default browser. Hover over a logo to see its accessible service name. Use the plus tile to open another HTTPS address.

The app opens websites in your default browser and does not store passwords or sign-in details. You will be signed in only when that browser already has an active session for the selected service. Google sign-in is available only on services that offer it.

Service artwork is bundled with the app and does not need to be fetched when it runs.

## Rebuild

On a Mac with the AppleScript/JXA tools installed, run:

```sh
osacompile -l JavaScript -s -o "Streaming Service Launcher.app" "Streaming Service Launcher.js"
mkdir -p "Streaming Service Launcher.app/Contents/Resources/ServiceArtwork"
cp ServiceArtwork/*.jpg "Streaming Service Launcher.app/Contents/Resources/ServiceArtwork/"
```

## Google Workspace Launcher

`Google Workspace Launcher.app` is a separate image-only launcher for Gmail, Drive, Docs, Sheets, Slides, Calendar, Meet, Classroom, Keep, Chat, Photos, and Maps. It opens each service in your default browser, using that browser's existing Google sign-in.

Rebuild it with:

```sh
osacompile -l JavaScript -s -o "Google Workspace Launcher.app" "Google Workspace Launcher.js"
mkdir -p "Google Workspace Launcher.app/Contents/Resources/GoogleWorkspaceArtwork"
cp GoogleWorkspaceArtwork/*.jpg "Google Workspace Launcher.app/Contents/Resources/GoogleWorkspaceArtwork/"
```
