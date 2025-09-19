Welcome to File Parted.


- A Prod Setup
    - Install node 8 (https://nodejs.org/en/download/package-manager/)
        -  ```curl -sL https://deb.nodesource.com/setup_8.x | sudo -E bash -```
        -  ```sudo apt-get install -y nodejs```
    - Install 'forever' to run the prod code
        - ```sudo npm install -g forever```
    - Add the code base
        - Either scp the compiled code base into the ec2 instance
            - Zip the file
                - ```tar -czvf file-parted.tar.gz file-parted```
            - ```scp -i ~/.aws/[YOUR_PEM].pem file-parted.tar.gz ubuntu@[INSTANCE_IP]:~```
            - UnZip the file in the instance
                - ```tar -xzvf file-parted.tar.gz```
        - or from scratch (npm install is memory hog so not good on small instances)
            - clone the repo from github
            - ```npm install```
            - ```npm run build```
    - Run the code (forever makes it run even once you exit the server)
        - ```npm run start:prod```
    - Stop the code
        - ```npm run stop:prod```
    
- Development
    - Do the same steps as above to get it running in prod mode locally on :4000
    - Start the DevServer on :3000 that will proxy the /api calls to the running prod server
        - ```npm run start```
    - Changes to the /src folder and app will auto reload the watching browsers
    - But, changes to the server like express route api changes will require another start:prod

- File Store
    - file-parted/server/file-store
        - Contains folders for each user
            - Folder names define the user list
            - txt files in folders are visible from front end
            - json files in folders are not visible in front end
        - Contains a config file
            - Defines the file stage list
            - Defines the possible file parts
            - Must be manually setup by ssh into the ec2 instance
            
- Creating dev data
    - Make some fake users and some fake files
        - Creates 14 users and random set of 0 - 5000 files each
        - Typically creates around 35,000 test files
        - Cleans out old generated dev data
        - Ignored by git
        - ``` npm run createDevData ```
    - Remove fake users and fake files
        - ``` npm run removeDevData ```
    

