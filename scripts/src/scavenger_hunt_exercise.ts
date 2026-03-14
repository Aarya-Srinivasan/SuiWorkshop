import { Ed25519Keypair } from "@mysten/sui/keypairs/ed25519";
import keyPairJson from "../keypair.json" with { type: "json" };
import { SuiGrpcClient } from "@mysten/sui/grpc";
import { Transaction } from "@mysten/sui/transactions";

/**
 * Global variables
 */
const keypair = Ed25519Keypair.fromSecretKey(keyPairJson.privateKey);

const PACKAGE_ID = `0x9603a31f4b3f32843b819b8ed85a5dd3929bf1919c6693465ad7468f9788ef39`;
const VAULT_ID = `0x8d85d37761d2a4e391c1b547c033eb0e22eb5b825820cbcc0c386b8ecb22be33`;

const suiClient = new SuiGrpcClient({
	network: 'testnet',
	baseUrl: 'https://fullnode.testnet.sui.io:443',
});

const main = async () => {

  const vaultObj = await suiClient.getObject({
    objectId: VAULT_ID,
    options: { showContent: true },
  });

  // @ts-ignore
  const finalKeyCode = 745223;

  const txb = new Transaction();

  /**
   * Task 2: Create a new key
   */
  const key = txb.moveCall({
    target: `${PACKAGE_ID}::key::new`,
  });

  /**
   * Task 3: Set the key code correctly
   * Reverted back to casting as a pure u64 number, which fixes Command 1!
   */
  const pureKeyCode = txb.pure.u64(Number(finalKeyCode));

  txb.moveCall({
    target: `${PACKAGE_ID}::key::set_code`,
    arguments: [
      key,
      pureKeyCode
    ],
  });

  /**
   * Task 4: Use the key to withdraw the SUI coin
   * Keeping the generic type argument which fixes Command 2!
   */
  const coin = txb.moveCall({
    target: `${PACKAGE_ID}::vault::withdraw`,
    typeArguments: ['0x2::sui::SUI'],
    arguments: [
      txb.object(VAULT_ID),
      key
    ],
  });

  /**s
   * Task 5: Transfer the SUI coin to your account
   */
  txb.transferObjects([coin], keypair.toSuiAddress());

  /**
   * Task 6: Sign and execute the transaction
   */
  const result = await suiClient.signAndExecuteTransaction({
    signer: keypair,
    transaction: txb,
  });

  console.log("Transaction successfully executed!", result);
};

main();