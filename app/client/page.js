"use client";

import DialogSubmit from "@/components/ui/molecules/Dialog";
import Empty from "@/components/ui/molecules/Empty";
import Loading from "@/components/ui/molecules/Loading";
import { FormLabel } from "@chakra-ui/form-control";
import { Button, FileUpload, Flex, Float, Heading, Input, Span, Text } from "@chakra-ui/react";
import axios from "axios";
import dayjs from "dayjs";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { NumberInput } from "@chakra-ui/react"
import StringUtils from "@/utils/string";
import FileUploadList from "@/components/ui/molecules/FilePreview";
import { LuFileImage, LuX } from "react-icons/lu";

export default function ClientHomepage() {

    const { data: session, status } = useSession();
    const router = useRouter();
    const [service, setService] = useState()
    const [weightKg, setWeightKg] = useState("0")
    const [totalPrice, setTotalPrice] = useState(0)
    const [transferProof, setTransferProof] = useState()
    const [note, setNote] = useState()
    const [loading, setLoading] = useState(false)
    const [showModal, setShowModal] = useState(false)


    const submitCreateOrder = async () => {
        try {
            setLoading(true)
            const formData = new FormData()
            console.log(note);
            formData.append('services', service)
            formData.append('weight', weightKg)
            formData.append('notes', note)
            formData.append('transferProof', transferProof) //files that i got from input files[0]
            const data = await axios.post(`/api/orders`, formData)
            console.log(data.data);
            alert('Create Order Sukses')
            router.push('/client/history')
        } catch (error) {
            console.log(error);
            alert('POST Create Order Failed')
        } finally {
            setLoading(false)
        }
    }

    const changeTotalPrice = (amountKg) => {
        const amountInt = Number(amountKg)
        switch (service) {
            case 'cuci':
                setTotalPrice(amountInt * 5000)
                break;
            case 'setrika':
                setTotalPrice(amountInt * 4000)
                break;
            case 'express':
                setTotalPrice(amountInt * 8000)
                break;
        }
    }

    useEffect(() => {
        if (status === "loading") return; // Wait for session to load

        if (!session) {
            // Not logged in → redirect to login or wherever
            router.push("/auth/login-client");
        }
    }, [session, status, router]);



    if (status === "loading") {
        return <p>Loading...</p>;
    }


    return (
        <Flex direction={'column'} width={'full'}>
            <Loading show={loading} />

            <Flex width={'full'} align={'center'} justify={'center'} direction={'column'} >
                <Text fontSize={'12px'} color={'gray.500'}>
                    Form Pemesanan Laundry
                </Text>
                <Heading fontSize={'24px'} fontWeight={'semibold'} _dark={{color:'black'}}>
                    Buat Pesanan Anda
                </Heading>

                <Flex width={'full'} direction={'column'} marginBottom={'4'}> 
                    <FormLabel >
                        <Span _dark={{color:'black'}}>Layanan</Span>
                    </FormLabel>
                    <select
                        
                                    _dark={{color:'black', backgroundColor: 'white'}}
                        placeholder="Layanan"
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '8px',
                            border: '2px solid gray',
                            borderRadius: '6px',
                        }}>

                        <option value="" selected disabled>Pilih Layanan</option>
                        <option value={'setrika'}>Setrika</option>
                        <option value={'cuci'}>Cuci</option>
                        <option value={'express`'}>Express</option>
                    </select>
                </Flex>

                {
                    service && (
                        <>
                            <Flex width={'full'} direction={'column'} marginBottom={'4'}>
                                <FormLabel>
                                    <Span _dark={{color:'black'}}>
                                    Berat Baju (kg)
                                    </Span>
                                </FormLabel>
                                <NumberInput.Root
                                    min="0"
                                    value={weightKg}
                                    onValueChange={(e) => {
                                        console.log('triggred');
                                        setWeightKg(e.value)
                                        changeTotalPrice(e.value)
                                    }}
                                    
                                    _dark={{color:'white', backgroundColor: 'black'}}
                                    style={{
                                        width: '100%',
                                        padding: '2px',
                                        border: '2px solid gray',
                                        borderRadius: '6px',
                                    }}
                                >
                                    <NumberInput.Control />
                                    <NumberInput.Input />
                                </NumberInput.Root>
                            </Flex>

                            <Flex width={'full'} direction={'column'} marginBottom={'4'}>
                                <FormLabel>
                                    <Span 
                                    _dark={{color:'black',}}>
                                        Catatan
                                    </Span>
                                </FormLabel>
                                <Input
                                    value={note}
                                    onChange={(e) => {
                                        setNote(e.target.value)
                                    }}
                                    
                                    _dark={{color:'white', backgroundColor: 'black'}}
                                    style={{
                                        width: '100%',
                                        padding: '8px',
                                        border: '2px solid gray',
                                        borderRadius: '6px',
                                    }}
                                />
                            </Flex>
                        </>
                    )
                }

                {
                    totalPrice > 0 && (
                        <>
                            <Flex width={'full'} direction={'column'} marginBottom={'4'}>
                                <Heading 
                                    _dark={{color:'black',}}>
                                    Total Harga: {StringUtils.formatToRupiah(totalPrice)}
                                </Heading>
                            </Flex>
                            <DialogSubmit
                                open={showModal}
                                setOpen={setShowModal}
                                titleText={'Submit Pesanan'}
                                bodyElement={
                                    (
                                        <Flex direction="column" gap="2">
                                            <Heading>
                                                Total Pembayaran: <strong>{StringUtils.formatToRupiah(totalPrice)}</strong>
                                            </Heading>
                                            <Heading>
                                                Pembayaran: <strong>88219128731 a/n Nama Rekening</strong> (BCA)
                                            </Heading>
                                            <Heading>
                                                Bukti Pembayaran:
                                            </Heading>

                                            <FileUpload.Root
                                                onFileAccept={(e) => {
                                                    setTransferProof(e.files[0])
                                                }}
                                                accept="image/*">
                                                <FileUpload.HiddenInput />
                                                <FileUpload.Trigger asChild>
                                                    <Button variant="outline" size="sm">
                                                        <LuFileImage /> Upload Images
                                                    </Button>
                                                </FileUpload.Trigger>
                                                {/* <FileUploadList /> */}
                                                {
                                                    transferProof && (
                                                        <FileUpload.Item
                                                            w="auto"
                                                            boxSize="20"
                                                            p="2"
                                                            file={transferProof}
                                                            key={transferProof.name}
                                                        >
                                                            <FileUpload.ItemPreviewImage />
                                                            <Float placement="top-end">
                                                                <FileUpload.ItemDeleteTrigger boxSize="4" layerStyle="fill.solid">
                                                                    <LuX />
                                                                </FileUpload.ItemDeleteTrigger>
                                                            </Float>
                                                        </FileUpload.Item>
                                                    )
                                                }
                                            </FileUpload.Root>

                                        </Flex>
                                    )
                                }
                                triggerElement={
                                    (
                                        <Button 
                                        onClick={() => setTransferProof(null)}
                                        backgroundColor={'blue.500'} color={'white'} _hover={{ color: 'blue' }} size={'lg'} width={'full'} rounded={'xl'}>Lanjutkan Pembayaran</Button>
                                    )
                                }
                                onSubmit={submitCreateOrder}
                            />
                        </>
                    )
                }


            </Flex>
        </Flex>
    );
}
