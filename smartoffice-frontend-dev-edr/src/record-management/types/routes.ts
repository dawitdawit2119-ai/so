export interface IRouteDef {
  element?: React.ReactElement;
  path?: string;
  index?: boolean;
  children?: IRouteDef[];
}
