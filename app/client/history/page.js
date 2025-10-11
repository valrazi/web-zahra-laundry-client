"use client";

import DialogSubmit from "@/components/ui/molecules/Dialog";
import Empty from "@/components/ui/molecules/Empty";
import Loading from "@/components/ui/molecules/Loading";
import StringUtils from "@/utils/string";
import { FormLabel } from "@chakra-ui/form-control";
import { Badge, Box, Button, Card, Flex, Heading, Icon, Input, Stack, Text } from "@chakra-ui/react";
import axios from "axios";
import dayjs from "dayjs";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaCalendarDays, FaClock } from "react-icons/fa6";

export default function ClientHomepage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(false)
    const [showModal, setShowModal] = useState(false)


    const fetchOrders = async () => {
        try {
            setLoading(true)
            const data = await axios.get(`/api/orders`)
            setOrders(data.data.orders)
        } catch (error) {
            console.log(error);
            alert('GET orders failed')
        } finally {
            setLoading(false)
        }
    }


    useEffect(() => {
        if (status === "loading") return; // Wait for session to load

        if (!session) {
            // Not logged in → redirect to login or wherever
            router.push("/auth/login-client");
        }
        fetchOrders()
    }, [session, status, router]);




    if (status === "loading") {
        return <p>Loading...</p>;
    }

    const showPickupCode = (pickupCode) => {
        alert(`Pickup Code: ${pickupCode}`)
    }


    return (
        <Flex direction={'column'} width={'full'}>
            <Loading show={loading} />

            <Flex width={'full'} align={'center'} justify={'center'} direction={'column'}>
                <Flex width={'full'} direction={'column'} marginBottom={'4'}>
                    {
                        orders.length
                            ? (
                                <>
                                    {orders.map((r) => (
                                        <Card.Root
                                            key={r.id}
                                            borderWidth="1px"
                                            borderRadius="lg"
                                            shadow="md"
                                            _hover={{ shadow: "xl", transform: "translateY(-2px)" }}
                                            transition="all 0.2s ease-in-out"
                                            my={'2'}
                                            _dark={{ backgroundColor: 'transparent', color: 'black' }}
                                        >
                                            <Card.Header pb={2}>
                                                <Flex justify="space-between" align="center">
                                                    <Box>
                                                        <Text fontSize="sm" color="gray.500">
                                                            Order ID
                                                        </Text>
                                                        <Heading size="md" fontWeight={'semibold'}>{r.order_id}</Heading>
                                                    </Box>
                                                    <Badge
                                                        backgroundColor={
                                                            r.order_status === "pending"
                                                                ? "yellow.500"
                                                                : r.order_status === "rejected"
                                                                    ? "red.500"
                                                                    : r.order_status === "accepted"
                                                                        ? "blue.500"
                                                                        : r.order_status.startsWith("progress-")
                                                                            ? "orange.500"
                                                                            : r.order_status === "completed"
                                                                                ? "green.500"
                                                                                : "gray.500"
                                                        }
                                                        color="white"
                                                        rounded="md"
                                                        px={2}
                                                        py={1}
                                                    >
                                                        {r.order_status}
                                                    </Badge>

                                                </Flex>
                                                <Box>
                                                    <Text fontSize="sm" color="gray.500">
                                                        Layanan
                                                    </Text>
                                                    <Heading size="md" fontWeight={'semibold'}>{r.order_services.toUpperCase()}</Heading>
                                                </Box>
                                            </Card.Header>

                                            <Card.Body>
                                                <Stack spacing={3}>
                                                    <Box>
                                                        <Text fontSize="sm" color="gray.500">
                                                            Total Pembayaran
                                                        </Text>
                                                        <Text fontWeight="bold">
                                                            {StringUtils.formatToRupiah(r.total_price)} ({r.total_weight_kg}kg)
                                                        </Text>
                                                    </Box>


                                                    <Flex justify={'space-between'}>
                                                        <Flex align="center" gap={2}>

                                                            <Icon color="gray.500" >
                                                                <FaCalendarDays />

                                                            </Icon>

                                                            <Text fontWeight="medium">
                                                                {new Date(r.created_at).toLocaleDateString("id-ID", {
                                                                    weekday: "long",
                                                                    day: "numeric",
                                                                    month: "long",
                                                                    year: "numeric",
                                                                })}
                                                            </Text>
                                                        </Flex>

                                                        {
                                                            r.order_status == 'completed' && (
                                                                <Button
                                                                    onClick={() => showPickupCode(r.pickup_code)}
                                                                    backgroundColor={'blue.500'} color={'white'} _hover={{ color: 'blue' }}
                                                                    size={'sm'} width={'fit'} px={2} rounded={'xl'}>Pickup Code</Button>
                                                            )
                                                        }
                                                    </Flex>
                                                </Stack>
                                            </Card.Body>
                                        </Card.Root>
                                    ))}
                                </>
                            )
                            : (<Empty />)
                    }
                </Flex>


            </Flex>
        </Flex>
    );
}
