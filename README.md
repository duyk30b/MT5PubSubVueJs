# I. Install
- Install nvm on Windows: https://github.com/nvm-windows/nvm/releases

- Install nvm on Ubuntu: 
`sudo apt install curl `
`curl https://raw.githubusercontent.com/creationix/nvm/master/install.sh | bash`
`source ~/.bashrc`

- Install NodeJs 16 and dependencies 
`nvm install 16.18.1`
`nvm use 16.18.1` OR `nvm use $(Get-Content .nvmrc)` (Windows)
`npm install`