
{ pkgs }: {
  deps = [
    pkgs.openssh
    pkgs.openjdk11
    pkgs.maven
    pkgs.nodejs-18_x
  ];
}
